import { PROJECT_STATUS, PROJECT_ROLE } from "@/lib/enum/projectEnum";
import { Practice } from "./employee/practice";

export interface Allocation {
  prjCode: string;
  prjName: string;
  genisysId: string;
  displayName: string;
  allocation: string;
  startDate: Date;
  endDate: Date;
  status: PROJECT_STATUS;
  prjAssId: string;
  prjRole: PROJECT_ROLE;
  skills: string;
  practice:Practice;
  experience:number
}

export interface AllocationFormData {
  prjCode: string;
  prjName: string;
  genisysId: string;
  displayName: string;
  allocation: string;
  startDate: Date;
  endDate: Date;
  status: PROJECT_STATUS;
  prjAssId: string;
  prjRole: PROJECT_ROLE | null;
  skills: string;
  practice:Practice;
  experience:number
}

export interface employeeAllocatdProject {
  projectName: string;
  projectCode: string;
  startDate: Date;
  endDate: Date;
  status: string;
  allocation: string;
  clientName:string
}
export interface AllocatedProject {
  assignments: employeeAllocatdProject[];
  systemStatus: string;
}
