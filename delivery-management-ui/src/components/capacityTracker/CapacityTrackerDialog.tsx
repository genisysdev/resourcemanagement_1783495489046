import { useState, useEffect, useMemo, FocusEvent, SetStateAction } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CapacityTracker, CapacityTrackerFormData } from '@/models/capacity-tracker';
import { Plus } from 'lucide-react';
import { Project } from '@/models/project';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { MONTHS, YEARS } from '@/lib/enum/capacityEnum';
import { getEmployees } from '@/lib/api/employees';

interface CapacityProps {
  combinedData?: CapacityTracker;
  onSave: (data: CapacityTrackerFormData) => Promise<void>;
  isNewEmployee: boolean;
  trigger?: React.ReactNode;
  projectNames: Project[];
}

interface EmployeeItem {
  genisysId: string;
  displayName: string;
  joiningDate: Date;
}

export function CapacityTrackerDialog({
  combinedData,
  isNewEmployee,
  onSave,
  trigger,
  projectNames
}: CapacityProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  // Separate search states for Employee ID and Employee Name
  const [searchEmployeeId, setSearchEmployeeId] = useState('');
  const [searchEmployeeName, setSearchEmployeeName] = useState('');

  const initialFormData: CapacityTrackerFormData = {
    genisysId: combinedData?.genisysId || '',
    displayName: combinedData?.displayName || '',
    project: combinedData?.project || '',
    month: combinedData?.month ?? null,
    year: combinedData?.year ?? null,
    billableHours: combinedData?.billableHours || 0,
    holidays: combinedData?.holidays || 0,
    plannedHours: combinedData?.plannedHours || 0,
    plannedLeaves: combinedData?.plannedLeaves || 0,
    unPlannedLeaves: combinedData?.unPlannedLeaves || 0,
    actualHours: combinedData?.actualHours || 0,
    variance: combinedData?.varience || 0,
    varience: 0,
    id: ''
  };

  const [formData, setFormData] = useState<CapacityTrackerFormData>(initialFormData);

  const filteredProjects = useMemo(() => {
    if (!searchQuery) return projectNames;
    return projectNames.filter((project) =>
      project.prjName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projectNames, searchQuery]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await getEmployees(false,false);
        const mapped = response.map((emp: any) => ({
          genisysId: emp.genisysId,
          displayName: emp.displayName,
          joiningDate: emp.joiningDate
        }));
        setEmployees(mapped);
      } catch (err) {
        console.error('Failed to fetch employees', err);
      }
    };

    if (open && isNewEmployee) fetchEmployees();
  }, [open, isNewEmployee]);

  useEffect(() => {
    const { billableHours, holidays, plannedLeaves, unPlannedLeaves } = formData;

    const calculatedPlannedHours = billableHours - holidays * 8 - plannedLeaves * 8;
    const calculatedActualHours = calculatedPlannedHours - unPlannedLeaves * 8;
    const calculatedVariance = calculatedPlannedHours - calculatedActualHours;

    setFormData((prevState) => ({
      ...prevState,
      plannedHours: calculatedPlannedHours >= 0 ? calculatedPlannedHours : 0,
      actualHours: calculatedActualHours >= 0 ? calculatedActualHours : 0,
      variance: calculatedVariance >= 0 ? calculatedVariance : 0
    }));
  }, [formData.billableHours, formData.holidays, formData.plannedLeaves, formData.unPlannedLeaves]);
  
  const filteredEmployees = useMemo(() => {
  return employees.filter(emp =>
    emp.displayName.toLowerCase().includes(searchEmployeeName.toLowerCase())
  );
}, [employees, searchEmployeeName]);

  const handleNumericChange = (field: string, value: string, setFormData: { (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (arg0: (prev: any) => any): void; }) => {
    setFormData(prev => ({
      ...prev,
      [field]: value === '' ? 0 : parseFloat(value) || 0
    }));
  };
  const handleNumericFocus = (e: { target: { select: () => void; }; }) => {
    e.target.select();
  };
  const handleNumericBlur = (e: FocusEvent<HTMLInputElement, Element>, field: string, setFormData: { (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (value: SetStateAction<CapacityTrackerFormData>): void; (arg0: (prev: any) => any): void; }) => {
    if (e.target.value === '') {
      setFormData(prev => ({ ...prev, [field]: 0 }));
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setSearchQuery('');
    setSearchEmployeeId('');
    setSearchEmployeeName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);

    setOpen(false);
    resetForm();
  };

  const handleCancel = () => {
    setOpen(false);
    resetForm();
  };

  const handleProjectChange = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      project: value
    }));
    setSearchQuery('');
  };

  const handleEmployeeSelect = (value: string) => {
    const selected = employees.find((emp) => emp.genisysId === value);
    setFormData((prevData) => ({
      ...prevData,
      genisysId: selected?.genisysId || '',
      displayName: selected?.displayName || ''
    }));
    setSearchEmployeeId('');
    setSearchEmployeeName('');
  };

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4" />
            Add Employee Capacity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[775px]">
        <DialogHeader>
          <DialogTitle>{combinedData ? 'Update Employee Capacity' : 'Add Employee Capacity'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-4">
            <div className="grid gap-2 col-span-1">
              <Label>Employee ID  <span className="text-red-500">*</span></Label>
              <Select
                value={formData.genisysId}
                onValueChange={handleEmployeeSelect}
                disabled={!isNewEmployee}
              >
                <SelectTrigger className="w-full overflow-hidden text-left">
                  <span className="block w-full overflow-hidden whitespace-nowrap text-ellipsis">
                    {formData.genisysId
                      ? employees.find(emp => emp.genisysId === formData.genisysId)?.genisysId
                      : 'Select Employee'}
                  </span>
                </SelectTrigger>
                <SelectContent
                  className="max-h-64 overflow-hidden bg-white dark:bg-[#1f1f1f] border dark:border-gray-700 rounded-md shadow-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-2 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-[#1f1f1f] z-10">
                    <input
                      type="text"
                      placeholder="Search Employee ID"
                      className="w-full px-3 py-2 text-sm border rounded-md
            bg-white text-black border-gray-300 
            dark:bg-[#2a2a2a] dark:text-white dark:border-gray-600 
            dark:focus:ring-blue-400"
                      onClick={(e) => e.stopPropagation()}
                      onFocus={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        setSearchEmployeeId(e.target.value);
                      }}
                      value={searchEmployeeId}
                      autoComplete="off"
                    />
                  </div>
                  <div
                    className="max-h-48 overflow-y-auto hide-webkit-scrollbar"
                    style={{
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    }}
                  >
                    {employees
                      .filter(
                        (emp) =>
                          emp.genisysId.toLowerCase().includes(searchEmployeeId.toLowerCase())
                      )
                      .map((emp) => (
                        <SelectItem key={emp.genisysId} value={emp.genisysId}>
                          {emp.genisysId}
                        </SelectItem>
                      ))}

                    {employees
                      .filter(
                        (emp) =>
                          emp.genisysId.toLowerCase().includes(searchEmployeeId.toLowerCase()) 
                      ).length === 0 && searchEmployeeId && (
                        <div className="p-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                          No employees found
                        </div>
                      )}
                  </div>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2 col-span-1">
              <Label>Employee Name <span className="text-red-500">*</span></Label>
              <Select
                value={formData.genisysId}
                onValueChange={handleEmployeeSelect}
                disabled={!isNewEmployee}
              >
                <SelectTrigger className="w-full overflow-hidden text-left">
                  <span className="block w-full overflow-hidden whitespace-nowrap text-ellipsis">
                    {formData.genisysId
                      ? (() => {
                          const selectedEmp = employees.find(emp => emp.genisysId === formData.genisysId);
                          return `${selectedEmp?.displayName}`;
                        })()
                      : 'Select Employee'}
                  </span>
                </SelectTrigger>
                <SelectContent
  className="max-h-64 overflow-hidden bg-white dark:bg-[#1f1f1f] border dark:border-gray-700 rounded-md shadow-md"
  onClick={(e) => e.stopPropagation()}
>
  <div className="p-2 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-[#1f1f1f] z-10">
    <input
      type="text"
      placeholder="Search Employee Name"
      className="w-full px-3 py-2 text-sm border rounded-md
        bg-white text-black border-gray-300 
        dark:bg-[#2a2a2a] dark:text-white dark:border-gray-600 
        dark:focus:ring-blue-400"
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      onChange={(e) => {
        e.stopPropagation();
        setSearchEmployeeName(e.target.value);
      }}
      value={searchEmployeeName}
      autoComplete="off"
    />
  </div>

  <div
    className="max-h-48 overflow-y-auto hide-webkit-scrollbar"
    style={{
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    }}
  >
    {filteredEmployees.map((emp) => (
      <SelectItem key={emp.genisysId} value={emp.genisysId}>
        {emp.displayName}
      </SelectItem>
    ))}

    {filteredEmployees.length === 0 && searchEmployeeName && (
      <div className="p-2 text-sm text-gray-500 dark:text-gray-400 text-center">
        No employees found
      </div>
    )}
  </div>
</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project">Project</Label>
              <Select
                value={formData.project}
                onValueChange={handleProjectChange}
              >
               <SelectTrigger className="w-full overflow-hidden text-left">
                  <span
                    className="block w-full overflow-hidden whitespace-nowrap text-ellipsis"
                    title={formData.project || 'Select a project'}
                  >
                    {formData.project || 'Select a project'}
                  </span>
                </SelectTrigger>
                <SelectContent
                  className="max-h-64 overflow-hidden bg-white dark:bg-[#1f1f1f] border dark:border-gray-700 rounded-md shadow-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-2 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-[#1f1f1f] z-10">
                    <input
                      type="text"
                      placeholder="Search projects..."
                      className="w-full px-3 py-2 text-sm border rounded-md
                    bg-white text-black border-gray-300 
                    dark:bg-[#2a2a2a] dark:text-white dark:border-gray-600 
                    dark:focus:ring-blue-400"
                      onClick={(e) => e.stopPropagation()}
                      onFocus={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        setSearchQuery(e.target.value);
                      }}
                      value={searchQuery}
                      autoComplete="off"
                    />
                  </div>
                  <div
                    className="max-h-48 overflow-y-auto hide-webkit-scrollbar"
                    style={{
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                    }}
                  >
                    {filteredProjects.map((project) => (
                      <SelectItem key={project.prjId} value={project.prjName}>
                        {project.prjName}
                      </SelectItem>
                    ))}

                    {filteredProjects.length === 0 && searchQuery && (
                      <div className="p-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                        No projects found
                      </div>
                    )}
                  </div>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="billableHours">Billable Hours</Label>
              <Input
                id="billableHours"
                placeholder='0'
                value={formData.billableHours.toString()}
                onChange={(e) => handleNumericChange('billableHours', e.target.value, setFormData)}
                onFocus={handleNumericFocus}
                onBlur={(e) => handleNumericBlur(e, 'billableHours', setFormData)}
                required
                type='number'
                min="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="holidays">Holidays</Label>
              <Input
                id="holidays"
                placeholder='0'
                value={formData.holidays.toString()}
                onChange={(e) => handleNumericChange('holidays', e.target.value, setFormData)}
                onFocus={handleNumericFocus}
                onBlur={(e) => handleNumericBlur(e, 'holidays', setFormData)}
                required
                type="number"
                min="0"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="plannedLeaves">Planned Leaves</Label>
              <Input
                id="plannedLeaves"
                placeholder='0'
                value={formData.plannedLeaves.toString()}
                onChange={(e) => handleNumericChange('plannedLeaves', e.target.value, setFormData)}
                onFocus={handleNumericFocus}
                onBlur={(e) => handleNumericBlur(e, 'plannedLeaves', setFormData)}
                required
                type="number"
                min="0"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="unPlannedLeaves">Unplanned Leaves</Label>
              <Input
                id="unPlannedLeaves"
                placeholder='0'
                value={formData.unPlannedLeaves.toString()}
                onChange={(e) => handleNumericChange('unPlannedLeaves', e.target.value, setFormData)}
                onFocus={handleNumericFocus}
                onBlur={(e) => handleNumericBlur(e, 'unPlannedLeaves', setFormData)}
                required
                type="number"
                min="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="plannedHours">Planned Hours</Label>
              <Input
                id="plannedHours"
                value={formData.plannedHours}
                onChange={(e) => setFormData({ ...formData, plannedHours: Number(e.target.value) })}
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actualHours">Actual Hours</Label>
              <Input
                id="actualHours"
                value={formData.actualHours}
                onChange={(e) => setFormData({ ...formData, actualHours: Number(e.target.value) })}
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="variance">Variance</Label>
              <Input
                id="variance"
                value={formData.variance}
                onChange={(e) => setFormData({ ...formData, variance: Number(e.target.value) })}
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="month">Month</Label>
              <Select
                value={formData.month?.toString() || ''}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, month: parseInt(value) }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Month" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MONTHS).map(([key, value]) => (
                    <SelectItem key={key} value={value}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="year">Year</Label>
              <Select
                value={formData.year?.toString() || ''}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, year: parseInt(value) }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((year, index) => (
                    <SelectItem key={index} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-5">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}