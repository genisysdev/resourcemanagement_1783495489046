import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { PROJECT_ROLE, PROJECT_STATUS } from "@/lib/enum/projectEnum";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllProjects } from "@/lib/api/projects";
import {
  Allocation,
  AllocationFormData,
  AllocatedProject,
} from "@/models/allocation";
import { getEmployees } from "@/lib/api/employees";
import { getAllocationByEmployeeId } from "@/lib/api/projectAllocation";
import { format } from "date-fns";
import { ALLOCATION_DATE_FORMAT } from "@/lib/constants";
import { getProjectRole, getProjectStatus } from "@/lib/utils/projectUtils";
import { Practice } from "@/models/employee/practice";
import { useAppStore } from "@/lib/store";

interface AllocationDialogProps {
  allocation?: Allocation;
  onSave: (data: AllocationFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

interface ProjectDropdownItem {
  prjCode: string;
  prjName: string;
  prjStartDt: Date;
}

interface employeeDropdownItems {
  genisysId: string;
  displayName: string;
  joiningDate: Date;
}

export function AllocationDialog({
  allocation,
  onSave,
  trigger,
}: Readonly<AllocationDialogProps>) {
  const { currentRoute } = useAppStore();
  const [open, setOpen] = useState(false);
  const [formValidate, setFormValidate] = useState(false);
  const [projectDropdownItems, setProjectDropdownItems] = useState<
    ProjectDropdownItem[]
  >([]);
  const [employeeDropdownItems, setEmployeeDropdownItems] = useState<
    employeeDropdownItems[]
  >([]);
  const [searchTermPrj, setSearchTermPrj] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [allocationDetails, setAllocationDetails] =
    useState<AllocatedProject | null>(null);
  const [formData, setFormData] = useState<AllocationFormData>({
    prjCode: "",
    prjName: allocation?.prjName || "",
    genisysId: "",
    displayName: "",
    allocation: "",
    status: allocation?.status || PROJECT_STATUS.Billed,
    startDate: null as unknown as Date,
    endDate: null as unknown as Date,
    prjAssId: "",
    prjRole: 1,
    skills: "",
    practice: Practice.Cloud,
    experience: 0,
  });
  const [listDirectReporters] = useState(currentRoute ===`allocation` ? true : false);

  useEffect(() => {
    if (!allocation) {
      // Reset formData when opening the dialog for a new allocation
      setFormData({
        prjCode: "",
        prjName: "",
        genisysId: "",
        displayName: "",
        allocation: "",
        status: PROJECT_STATUS.Billed,
        startDate: null as unknown as Date,
        endDate: null as unknown as Date,
        prjAssId: "",
        prjRole: null,
        skills: "",
        practice: Practice.Cloud,
        experience: 0,
      });
      setFormValidate(false);
      setAllocationValidate(false);
    } else {
      // Populate formData if editing an existing allocation
      setFormData(allocation);
      setFormValidate(false);
    }
    loadProjects();
  }, [open, allocation]);

  useEffect(() => {
    if (formData.genisysId && employeeDropdownItems.length > 0) {
      const selectedEmployee = employeeDropdownItems.find(
        (employee) => employee.genisysId === formData.genisysId
      );
      setFormData((prevData) => ({
        ...prevData,
        displayName: selectedEmployee ? selectedEmployee.displayName : "",
      }));
    }
  }, [formData.genisysId, employeeDropdownItems]);

  useEffect(() => {
    if (openDialog) {
      loadEmpProjectAllocations();
    }
  }, [openDialog]);

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const loadEmpProjectAllocations = async () => {
    try {
      const response = await getAllocationByEmployeeId(formData.genisysId);

      setAllocationDetails(response);
    } catch (error) {
      console.error("Failed to load projects or employees:", error);
    }
  };
  const loadProjects = async () => {
    try {
      const fetchedProjects = await getAllProjects();
      setProjectDropdownItems(fetchedProjects);

      const fetchEmployee = await getEmployees(listDirectReporters,false);
      const mappedEmployees: employeeDropdownItems[] = fetchEmployee.map(
        (employee) => ({
          genisysId: employee.genisysId,
          displayName: employee.displayName,
          joiningDate: employee.joiningDate,
        })
      );

      setEmployeeDropdownItems(mappedEmployees);
    } catch (error) {
      console.error("Failed to load projects or employees:", error);
    }
  };

  const [allocationValidate, setAllocationValidate] = useState(false);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "allocation") {
      const allocationValue = parseFloat(value);
      if (
        isNaN(allocationValue) ||
        allocationValue < 0 ||
        allocationValue > 100
      ) {
        setAllocationValidate(true);
      } else {
        setAllocationValidate(false);
      }
    }
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const getSelectedEmployee = (
    genisysId: string,
    employeeList: employeeDropdownItems[]
  ) => {
    return employeeList.find((employee) => employee.genisysId === genisysId);
  };

  useEffect(() => {
    if (formData.genisysId && employeeDropdownItems.length > 0) {
      const selectedEmployee = getSelectedEmployee(
        formData.genisysId,
        employeeDropdownItems
      );
      setFormData((prevData) => ({
        ...prevData,
        displayName: selectedEmployee ? selectedEmployee.displayName : "",
      }));
    }
  }, [formData.genisysId, employeeDropdownItems]);

  const validateForm = () => {
    const requiredFields: (keyof AllocationFormData)[] = [
      "prjCode",
      "prjName",
      "allocation",
      "status",
      "startDate",
      "endDate",
      "genisysId",
      "displayName",
    ];

    const allFieldsFilled = requiredFields.every((field) => {
      const value = formData[field];
      return (
        value !== undefined && value !== null && value.toString().trim() !== ""
      );
    });

    if (!allFieldsFilled) {
      setFormValidate(true);
      return false;
    }

    const allocationValue = parseFloat(formData.allocation || "0");
    if (
      isNaN(allocationValue) ||
      allocationValue <= 0 ||
      allocationValue > 100
    ) {
      setFormValidate(true);
      return false;
    }

    const { startDate, endDate, genisysId } = formData;

    const selectedProject = projectDropdownItems.find(
      (project) => project.prjCode === formData.prjCode
    );
    if (selectedProject && startDate) {
      const projectStartDate = new Date(selectedProject.prjStartDt);
      if (new Date(startDate) < projectStartDate) {
        setFormValidate(true);
        return false;
      }
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      setFormValidate(true);
      return false;
    }

    const selectedEmployee = getSelectedEmployee(
      genisysId,
      employeeDropdownItems
    );
    const employeeJoiningDate = selectedEmployee?.joiningDate;

    if (
      employeeJoiningDate &&
      startDate &&
      new Date(employeeJoiningDate) > new Date(startDate)
    ) {
      setFormValidate(true);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidate(true);
    if (validateForm()) {
      await onSave(formData);
      setOpen(false);
    }
  };

  const handleEployeeOnchangeDropdown = (value: any) => {
    setOpenDialog(true);
    return setFormData({ ...formData, genisysId: value });
  };

  return (
    <> 
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || ( currentRoute === "allocation" ?
          <Button >
            <Plus className="h-4 w-4 mr-2" />
            Add Allocation
          </Button> :""
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {allocation ? "Edit Assign Project" : "Assign Project"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid gap-4">
          <div className="grid gap-2">
              <Label htmlFor="employee">
                Employee ID/Name <span className="text-red-500">*</span>{" "}
              </Label>
              <div className="relative">
                <Select
                  value={formData.genisysId}
                  onValueChange={(value) =>
                    handleEployeeOnchangeDropdown(value as String)
                  }
                  disabled={!!allocation}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Employee" />
                  </SelectTrigger>

                  <SelectContent style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    <div className="p-2">
                      <Input
                        type="text"
                        placeholder="Search Employee with ID and Name"
                        className="w-full p-1 border rounded"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        disabled={!!allocation}
                        onKeyDown={(e) => e.stopPropagation()}
                      />
                    </div>

                    <div className="max-h-[180px] overflow-y-auto">
                      {employeeDropdownItems
                        .filter(
                          (employee) =>
                            employee.displayName
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase()) ||
                            employee.genisysId
                              .toString()
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase())
                        )
                        .map((employee) => (
                          <SelectItem
                            key={employee.genisysId}
                            value={employee.genisysId}
                          >
                            {employee.genisysId}/ {employee.displayName}
                          </SelectItem>
                        ))}
                    </div>
                  </SelectContent>
                  
                </Select>
                {formValidate &&
                  (!formData.genisysId || !formData.displayName) && (
                    <p className="text-red-500 text-sm">
                      Employee ID/Name is required.
                    </p>
                  )}
              </div>
            </div>
            
            <div className="grid gap-2">
            <Label htmlFor="project">
              Project ID/Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Select
                value={formData.prjCode}
                onValueChange={(value) => {
                  const selectedProject = projectDropdownItems.find(
                    (project) => project.prjCode === value
                  );
                  if (selectedProject) {
                    setFormData((prevData) => ({
                      ...prevData,
                      prjCode: selectedProject.prjCode,
                      prjName: selectedProject.prjName,
                    }));
                  }
                }}
                disabled={!!allocation}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Project" />
                </SelectTrigger>

                <SelectContent style={{ maxHeight: "200px", overflowY: "auto" }}>
                  <div className="p-2">
                    <Input
                      type="text"
                      placeholder="Search Project with ID and Name"
                      className="w-full p-1 border rounded"
                      value={searchTermPrj}
                      onChange={(e) => setSearchTermPrj(e.target.value)}
                      disabled={!!allocation}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>

                  <div className="max-h-[180px] overflow-y-auto">
                    {projectDropdownItems
                      .filter(
                        (project) =>
                          project.prjName.toLowerCase().includes(searchTermPrj.toLowerCase()) ||
                          project.prjCode.toString().toLowerCase().includes(searchTermPrj.toLowerCase())
                      )
                      .map((project) => (
                        <SelectItem key={project.prjCode} value={project.prjCode}>
                          {project.prjCode}/ {project.prjName}
                        </SelectItem>
                      ))}
                  </div>
                </SelectContent>
              </Select>
              {formValidate && (!formData.prjCode || !formData.prjName) && (
                <p className="text-red-500 text-sm">Project ID/Name is required.</p>
              )}
            </div>
          </div>
          
            <Dialog open={openDialog} onOpenChange={handleCloseDialog}>
              <DialogContent
                className={
                  allocationDetails?.systemStatus
                    ? "sm:max-w-[800px]"
                    : "sm:max-w-[400px]"
                }
              >
                <DialogHeader>
                  <DialogTitle>
                    {formData.displayName}{" "}
                    {allocationDetails?.systemStatus
                      ? ` : ${allocationDetails.systemStatus}`
                      : ""}
                  </DialogTitle>
                  {allocationDetails?.assignments ? (
                    <DialogTitle>Allocated Projects</DialogTitle>
                  ) : (
                    ""
                  )}
                </DialogHeader>
                <>
                  {allocationDetails?.assignments ? (
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Project Name</TableHead>
                          <TableHead>Client Name</TableHead>
                          <TableHead>Start Date</TableHead>
                          <TableHead>End Date</TableHead>
                          <TableHead>Allocation</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allocationDetails.assignments.map(
                          (allocation: any) => (
                            <TableRow key={allocation.projectName}>
                              <TableCell>{allocation.projectName}</TableCell>
                              <TableHead>{allocation.clientName}</TableHead>
                              <TableCell>
                                {format(
                                  new Date(allocation.startDate),
                                  ALLOCATION_DATE_FORMAT
                                )}
                              </TableCell>
                              <TableCell>
                                {format(
                                  new Date(allocation.endDate),
                                  ALLOCATION_DATE_FORMAT
                                )}
                              </TableCell>
                              <TableCell>{allocation.allocation}</TableCell>
                              <TableCell>{allocation.status}</TableCell>
                            </TableRow>
                          )
                        )}
                      </TableBody>
                    </Table>
                  ) : (
                    <span style={{ fontWeight: "bold" }}>100% Available</span>
                  )}
                </>
                <div className="flex justify-end gap-3">
                  <Button
                    size={"sm"}
                    onClick={handleCloseDialog}
                    color="primary"
                  >
                    Close
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <div className="grid gap-2">
              <Label htmlFor="prjRole">
                Project Role <span className="text-red-500">*</span>{" "}
              </Label>
                <Select
                  value={formData.prjRole !== null && formData.prjRole !== undefined ? formData.prjRole.toString() : ""}
                  onValueChange={(value) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      prjRole: parseInt(value),
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Project Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PROJECT_ROLE)
                      .filter((value) => typeof value === "number")
                      .map((value) => (
                        <SelectItem key={value} value={value.toString()}>
                          {getProjectRole(value)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              {formValidate && !formData.prjRole && (
                <p className="text-red-500 text-sm">
                  Project Role is required.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="allocation">
                Allocation (%) <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="allocation"
                name="allocation"
                type="number"
                min="0"
                max="100"
                value={formData.allocation}
                onChange={handleChange}
              />
              {formValidate && !formData.allocation && (
              <p className="text-red-500 text-sm">
                Allocation is required.
              </p>
              )}

              {allocationValidate && (
                <p className="text-red-500 text-sm">
                  Allocation must be a positive number and cannot be more than 100.   
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="status">
                Status <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={formData.status?.toString() || "1"}
                onValueChange={(value) =>
                  setFormData((prevData) => ({
                    ...prevData,
                    status: parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PROJECT_STATUS)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getProjectStatus(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.status && (
                <p className="text-red-500 text-sm">Status is required.</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="startDate">
                Start Date <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                value={
                  formData.startDate
                    ? new Date(formData.startDate).toISOString().slice(0, 10)
                    : ""
                }
                onChange={handleChange}
              />
              
              {formValidate && (
                <>
                  {!formData.startDate && (
                    <p className="text-red-500 text-sm">Start Date is required.</p>
                  )}
                  {(() => {
                    const selectedEmployee = getSelectedEmployee(
                      formData.genisysId,
                      employeeDropdownItems
                    );
                    return (
                      selectedEmployee?.joiningDate &&
                      new Date(selectedEmployee.joiningDate) >
                        new Date(formData.startDate)
                    );
                  })() && (
                    <p className="text-red-500 text-sm">
                      Employee joining date cannot be later than allocation
                      Start Date.
                    </p>
                  )}
                  {(() => {
                    const selectedProject = projectDropdownItems.find(
                      (project) => project.prjCode === formData.prjCode
                    );
                    return (
                      selectedProject &&
                      formData.startDate &&
                      new Date(formData.startDate) <
                        new Date(selectedProject.prjStartDt)
                    );
                  })() && (
                    <p className="text-red-500 text-sm">
                      Allocation Start Date cannot be earlier than the Project
                      Start Date.
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="endDate">
                End Date <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="endDate"
                name="endDate"
                type="date"
                value={
                  formData.endDate
                    ? new Date(formData.endDate).toISOString().slice(0, 10)
                    : ""
                }
                onChange={handleChange}
              />
              {formValidate && !formData.endDate && (
                <p className="text-red-500 text-sm">End Date is required.</p>
              )}
              {formValidate &&
                formData.startDate &&
                formData.endDate &&
                new Date(formData.startDate) > new Date(formData.endDate) && (
                  <p className="text-red-500 text-sm">
                    Allocation Start Date cannot be later than allocation End Date.
                  </p>
                )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
