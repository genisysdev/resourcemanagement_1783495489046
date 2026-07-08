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
import { Project, ProjectFormData } from "@/models/project";
import { Plus, X } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { PROJECT_CATEGORY, PROJECT_BILLING } from "@/lib/enum/projectEnum";
import {
  getProjectBilling,
  getProjectCategory,
} from "@/lib/utils/projectUtils";
import { getProjects } from "@/lib/api/projects";
import { VALID_NAME_REGEX, sortUsersByName, VALID_CLIENT_PROJECT_NAME_REGEX } from "@/lib/constants";

import { getAppUsersByRole } from '@/lib/api/projects';
import {getCurrentUser }  from '@/lib/auth';
import { UserRole } from "@/lib/enum/userEnum";
interface ProjectDialogProps {
  project?: Project;
  onSave: (data: ProjectFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

export function ProjectDialog({
  project,
  onSave,
  trigger,
}: ProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [formValidate, setFormValidate] = useState(false);
  const [formData, setFormData] = useState<ProjectFormData>({
    prjCode: "",
    prjName: "",
    prjStartDt: null as unknown as Date,
    prjCloseDt: null as unknown as Date,
    prjType: PROJECT_CATEGORY.Client,
    prjMgr: "",
    prjMgrId:"",
    accManager: "",
    custName: "",
    prjBillModel: PROJECT_BILLING.FixedBid,
    cntctPrsn: "",
  });
  
  const [projectManagers, setProjectManagers] = useState<{ id: string; name: string | undefined}[]>([]); 
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredProjectManagers = projectManagers.filter((pm) =>
    pm.name !=undefined ? pm.name.toLowerCase().includes(searchQuery.toLowerCase()):""
  );

  const [prjCodeExists, setPrjCodeExists] = useState<string | null>(null);
  
  useEffect(() => {
    if (project) {
      setFormData(project);
    }
  }, [project]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [pmData, sdData] = await Promise.all([
          getAppUsersByRole(UserRole.PM),
          getAppUsersByRole(UserRole.SD),
        ]);
        const userRole = pmData.concat(sdData);

        setProjectManagers(sortUsersByName(userRole));
  
        const currentUser = getCurrentUser();
        if (currentUser) {
          if (!project && currentUser.username) {
            const manager = userRole.find((user) => user.email === currentUser.username);
            if (manager) {
              setFormData((prevData) => ({
                ...prevData,
                prjMgr: manager.name,
                prjMgrId: manager.id
              }));
            }
          }
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    
    if (open) {
      fetchUsers();
    }
  }, [open]);
  
  
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {

    const { name, value } = e.target;
    if (
      (name === "cntctPrsn" || name === "accManager") &&
      !VALID_NAME_REGEX.test(value)
    ) {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
      return;
    }
    if (
      (name === "prjName" || name === "custName") && 
      !VALID_CLIENT_PROJECT_NAME_REGEX.test(value)
    ) {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
      return;
    }
    setFormData((prevData) => ({
      ...prevData,
      [name]:
        name === "PrjStartDt" || name === "PrjCloseDt"
          ? new Date(value)
          : value,
    }));
    if (name === "prjCode" && !project && value) {
      try {
        const projects = await getProjects();
        const prjCodeExists = projects.some(
          (existingProject) => existingProject.prjCode === value
        );
        if (prjCodeExists) {
          setPrjCodeExists("Project ID already exists.");
        } else {
          setPrjCodeExists(null);
        }
      } catch (error) {
        setPrjCodeExists("Error checking Project ID.");
      }
    }
  };

  const validateForm = () => {
    const requiredFields: (keyof ProjectFormData)[] = [
      "prjCode",
      "prjName",
      "custName",
      "cntctPrsn",
      "prjMgr",
      "accManager",
      "prjStartDt",
    ];

    if (
      !VALID_NAME_REGEX.test(formData.cntctPrsn) ||
      !VALID_NAME_REGEX.test(formData.accManager) ||
      !VALID_CLIENT_PROJECT_NAME_REGEX.test(formData.custName) ||
      !VALID_CLIENT_PROJECT_NAME_REGEX.test(formData.prjName)
    ) {
      return false;
    }

    if (formData.prjCloseDt && formData.prjStartDt) {
      if (formData.prjCloseDt < formData.prjStartDt) {
        return false;
      }
    }
    return requiredFields.every((field) => {
      const value = formData[field];
      return (
        value !== undefined && value !== null && value.toString().trim() !== ""
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidate(true);
    setPrjCodeExists(null);
    if (!validateForm()) return;
    try {
      if (!project && formData.prjCode) {
        const projects = await getProjects();
        const prjCodeExists = projects.some(
          (existingProject) => existingProject.prjCode === formData.prjCode
        );
        if (prjCodeExists) {
          setPrjCodeExists("Project ID already exists.");
          return;
        }
      }
      await onSave(formData);
      setOpen(false);
    } catch (error) {
      setPrjCodeExists("Error checking Project ID or saving project.");
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            onClick={() => {
              setFormValidate(false);
              setPrjCodeExists(null);
              if (!project) {
                setFormData({
                  prjCode: "",
                  prjName: "",
                  prjStartDt: null as unknown as Date,
                  prjCloseDt: null as unknown as Date,
                  prjType: PROJECT_CATEGORY.Client,
                  prjMgr: "",
                  prjMgrId:"",
                  accManager: "",
                  custName: "",
                  prjBillModel: PROJECT_BILLING.FixedBid,
                  cntctPrsn: "",
                });
              }
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Project
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="lg:max-w-[775px]">
        <DialogHeader>
          <DialogTitle>
            {project ? "Edit Project" : "Add New Project"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="prjCode">
                Project ID <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="prjCode"
                name="prjCode"
                value={formData.prjCode}
                readOnly={!!project}
                onChange={handleChange}
              />
              {formValidate && !formData.prjCode && (
                <p className="text-red-500 text-sm">Project id is required.</p>
              )}
              {prjCodeExists && (<p className="text-red-500 text-sm">{prjCodeExists}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prjName">
                Project Name <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="prjName"
                name="prjName"
                value={formData.prjName}
                onChange={handleChange}
              />
              {formValidate && !formData.prjName && (
                <p className="text-red-500 text-sm">
                  Project name is required.
                </p>
              )}
              {formValidate && formData.prjName && !VALID_CLIENT_PROJECT_NAME_REGEX.test(formData.prjName) && (
                <p className="text-red-500 text-sm">
                  Project name must only contain letters, spaces, or hyphens.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="custName">
                Client <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="custName"
                name="custName"
                value={formData.custName}
                onChange={handleChange}
              />
              {formValidate && !formData.custName && (
                <p className="text-red-500 text-sm">
                  Client name is required.
                </p>
              )}
              {formValidate && formData.custName && !VALID_CLIENT_PROJECT_NAME_REGEX.test(formData.custName) && (
                <p className="text-red-500 text-sm">
                  Client name must only contain letters, spaces, or hyphens.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cntctPrsn">
                Client Manager <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="cntctPrsn"
                name="cntctPrsn"
                value={formData.cntctPrsn}
                onChange={handleChange}
              />
              {formValidate && !formData.cntctPrsn && (
                <p className="text-red-500 text-sm">
                  Customer manager is required.
                </p>
              )}
              {formValidate && formData.cntctPrsn && !VALID_NAME_REGEX.test(formData.cntctPrsn) && (
                <p className="text-red-500 text-sm">
                  Client manager must only contain letters.
                </p>
              )}
            </div>

            <div className="grid gap-2">
  <Label htmlFor="prjMgr">
    Project Manager <span className="text-red-500">*</span>{" "}
  </Label>
  <div className="relative">
    <Select
      value={formData.prjMgrId}
      onValueChange={(value) => {
        const selectedManager = projectManagers.find(pm => pm.id === value);
        setFormData(prevData => ({
          ...prevData,
          prjMgr: selectedManager?.name || "",
          prjMgrId: value,
        }));
      }}
    >
      <SelectTrigger>
        <span>{formData.prjMgr || 'Select Project Manager'}</span>
      </SelectTrigger>
      <SelectContent
        className="max-h-64 overflow-hidden bg-white dark:bg-[#1f1f1f] border dark:border-gray-700 rounded-md shadow-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-[#1f1f1f] z-10">
          <input
            type="text"
            placeholder="Search by Project Manager"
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
          {filteredProjectManagers.length > 0 ? (
            filteredProjectManagers.map((pm) => (
              <SelectItem key={pm.id} value={pm.id}>
                {pm.name}
              </SelectItem>
            ))
          ) : (
            <div className="p-2 text-sm text-gray-500 dark:text-gray-400 text-center">
              No results found
            </div>
          )}
        </div>
      </SelectContent>
    </Select>

    {formData.prjMgr && !project && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          setFormData((prevData) => ({ ...prevData, prjMgr: "" }));
        }}
        className="absolute right-8 top-1/2 transform -translate-y-1/2"
      >
        <X size={14} />
      </button>
    )}
  </div>

  {formValidate && !formData.prjMgr && (
    <p className="text-red-500 text-sm">
      Project manager is required.
    </p>
  )}
</div>

            <div className="grid gap-2">
              <Label htmlFor="accManager">
                Account Manager <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                id="accManager"
                name="accManager"
                value={formData.accManager}
                onChange={handleChange}
              />
              {formValidate && !formData.accManager && (
                <p className="text-red-500 text-sm">
                  Account manager is required.
                </p>
              )}
              {formValidate && formData.accManager && !VALID_NAME_REGEX.test(formData.accManager) && (
                <p className="text-red-500 text-sm">
                  Account manager must only contain letters.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prjType">
                Project Type <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={
                  formData.prjType?.toString() ||
                  PROJECT_CATEGORY.Client.toString()
                }
                onValueChange={(value) =>
                  setFormData((prevData) => ({
                    ...prevData,
                    prjType: parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PROJECT_CATEGORY)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getProjectCategory(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.prjType && (
                <p className="text-red-500 text-sm">
                  Project type is required.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prjBillModel">
                Billing Type <span className="text-red-500">*</span>{" "}
              </Label>
              <Select
                value={
                  formData.prjBillModel?.toString() ||
                  PROJECT_BILLING.FixedBid.toString()
                }
                onValueChange={(value) =>
                  setFormData((prevData) => ({
                    ...prevData,
                    prjBillModel: parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PROJECT_BILLING)
                    .filter((value) => typeof value === "number")
                    .map((value) => (
                      <SelectItem key={value} value={value.toString()}>
                        {getProjectBilling(value)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formValidate && !formData.prjBillModel && (
                <p className="text-red-500 text-sm">
                  Billing type is required.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prjStartDt">
                Start Date <span className="text-red-500">*</span>{" "}
              </Label>
              <Input
                type="date"
                name="prjStartDt"
                value={
                  formData.prjStartDt
                    ? new Date(formData.prjStartDt).toISOString().slice(0, 10)
                    : ""
                }
                onChange={handleChange}
              />
              {formValidate && !formData.prjStartDt && (
                <p className="text-red-500 text-sm">Start date is required.</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prjCloseDt">End Date (optional)</Label>
              <Input
                type="date"
                name="prjCloseDt"
                value={
                  formData.prjCloseDt
                    ? new Date(formData.prjCloseDt).toISOString().slice(0, 10)
                    : "NA"
                }
                onChange={handleChange}
              />
                {formValidate && formData.prjCloseDt && formData.prjCloseDt < formData.prjStartDt && (
                <p className="text-red-500 text-sm">End date should not be earlier than start date.</p>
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
