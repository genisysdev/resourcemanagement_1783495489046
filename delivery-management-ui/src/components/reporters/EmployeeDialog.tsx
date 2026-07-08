import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Employee, EmployeeFormData } from "@/models/employee/employee";
import { Plus } from "lucide-react";
import { Practice } from "@/models/employee/practice";
import { getPracticeName } from "@/lib/utils/practiceUtils";
import { EMPLOYEE_TYPE } from "@/lib/enum/employmentTypeEnum";
import { getEmployeeType } from "@/lib/utils/employmentTypeUtils";

interface EmployeeDialogProps {
  employee?: Employee;
  onSave: (data: EmployeeFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

export function EmployeeDialog({
  employee,
  onSave,
  trigger,
}: Readonly<EmployeeDialogProps>) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<EmployeeFormData>(
    employee || {
      id: "",
      managerId: "",
      genisysId: "",
      displayName: "",
      emailId: "",
      practice: Practice.Cloud,
      experience: 0,
      skills: "",
      projects: "",
      status:"",
      availability: 0,
      billable: true,
      terminationDate: null as unknown as Date,
      joiningDate: null as unknown as Date,
      projectAssignmentList	:[],
      employmentType: EMPLOYEE_TYPE.Permanent,
      employmentPercentage: 0
    }
  );

  const [formValidate, setFormValidate] = useState(false);

  useEffect(() => {
    if (!open) {
      setFormValidate(false);
    }
  }, [open]);

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    }
  }, [employee]);
  
  useEffect(() => {
    if (formData.employmentType === EMPLOYEE_TYPE.Permanent) {
      if (formData.employmentPercentage !== 100) {
        setFormData((prevData) => ({
          ...prevData,
          employmentPercentage: 100,
        }));
      }
    } else if (formData.employmentPercentage === 100) {
      setFormData((prevData) => ({
        ...prevData,
        employmentPercentage: 0,
      }));
    }
  }, [formData.employmentType]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === "terminationDate" ?(value ? new Date(value) : null)
      : value,
    }));
  };

  const validateForm = () => {
    const requiredFields: (keyof EmployeeFormData)[] = [
      "experience",
      "billable",
      "practice",
    ];

    const isValid = requiredFields.every((field) => {
      const value = formData[field];
      return value !== undefined && value !== null && value.toString().trim() !== "";
    });
    if (formData.billable && !formData.employmentType) {
      return false;
    }
    if (
      formData.billable && (formData.employmentPercentage <= 0)
    ) {
      return false;
    }
  
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidate(true);
    if (formData.experience < 1 || formData.experience > 50) {
      return;
    }
    if (
      validateForm() &&
      (!formData.terminationDate ||
        new Date(formData.terminationDate).setHours(0, 0, 0, 0) >=
        new Date().setHours(0, 0, 0, 0))
    ) {
      await onSave(formData);
      setOpen(false);
      setFormValidate(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{employee ? `Update Employee :  ` : ""}</DialogTitle>
          <DialogTitle>
            {employee
              ? ` ${formData.displayName}  /  ${formData.genisysId} `
              : ""}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="experience">
                Experience (years) <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="experience"
                type="number"
                min="1"
                max="50"
                value={formData.experience}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    experience: Number(e.target.value),
                  })
                }
              />
              {formValidate &&
                (formData.experience === undefined ||
                  formData.experience < 1 || formData.experience > 50) && (
                  <p className="text-red-500 text-sm">
                    Experience must be between 1 and 50.
                  </p>
                )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="availability">Availability (%)</Label>
              <Input
                id="availability"
                type="number"
                min="0"
                max="100"
                value={formData.availability}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    availability: Number(e.target.value),
                  })
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="billable">
                Billable <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={formData.billable ? "true" : "false"}
                onValueChange={(value) =>
                  setFormData({ ...formData, billable: value === "true" })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Billable Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Billable</SelectItem>
                  <SelectItem value="false">Non Billable</SelectItem>
                </SelectContent>
              </Select>
              {formValidate && formData.billable === undefined && (
                <p className="text-red-500 text-sm">
                  Billable status is required.
                </p>
              )}
            </div>

            {formData.billable && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="employmentType">
                    Employment Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={
                      formData.employmentType?.toString() ||
                      EMPLOYEE_TYPE.Permanent.toString()
                    }
                    onValueChange={(value) =>
                      setFormData((prevData) => ({
                        ...prevData,
                        employmentType: parseInt(value),
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Employment Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(EMPLOYEE_TYPE)
                        .filter((value) => typeof value === "number")
                        .map((value) => (
                          <SelectItem key={value} value={value.toString()}>
                            {getEmployeeType(value)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {formValidate && !formData.employmentType && (
                    <p className="text-red-500 text-sm">
                      Employment Type is required when Billable is true.
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="employmentPercentage">
                    Employment(%){" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="employmentPercentage"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.employmentPercentage}
                    onChange={(e) =>
                      setFormData({ ...formData, employmentPercentage: e.target.value as any })
                    }
                    disabled={
                      formData.employmentType === EMPLOYEE_TYPE.Permanent
                    }
                  />
                  {formValidate && formData.billable && formData.employmentPercentage <= 0 && (
                    <p className="text-red-500 text-sm">
                      Employment Percentage must be greater than 0 when billable is true.
                    </p>
                  )}
                </div>
              </>
            )}
            <div className="grid gap-2">
              <Label htmlFor="practice">
                Practice <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={formData.practice?.toString() || undefined}
                onValueChange={(value) =>
                  setFormData({ ...formData, practice: value as any })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Practice" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Practice)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getPracticeName(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && formData.practice === undefined && (
                <p className="text-red-500 text-sm">Practice is required.</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="terminationDate">
                Termination Date (optional)
              </Label>
              <Input
                name="terminationDate"
                type="date"
                value={
                  formData.terminationDate
                    ? new Date(formData.terminationDate)
                      .toISOString()
                      .slice(0, 10)
                    : ""
                }
                onChange={handleChange}
              />
              {formValidate && formData.terminationDate && (
                <p className="text-red-500 text-sm">
                  {new Date(formData.terminationDate).getTime() <
                    new Date().setHours(0, 0, 0, 0)
                    ? "Termination date must be today or a future date."
                    : ""}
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
  );
}
