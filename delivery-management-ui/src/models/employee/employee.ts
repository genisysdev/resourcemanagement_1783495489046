import { Practice } from "./practice";
import { PROJECT_STATUS, PROJECT_ROLE } from "@/lib/enum/projectEnum";
import { EMPLOYEE_TYPE } from "@/lib/enum/employmentTypeEnum";

export interface Employee {
    map(arg0: (emp: { experience: any; }) => any): unknown;
    id: string;
    managerId: string;
    genisysId: string;
    displayName: string;
    emailId: string;
    practice: Practice;
    experience: number;
    skills: string;
    projects:string;
    status: string;
    availability: number;
    billable: boolean;
    terminationDate: Date;
    joiningDate: Date;
    projectAssignmentList: ProjectAssignment[];
    employmentType: EMPLOYEE_TYPE;
    employmentPercentage: number;
    
  }
  
  export interface ProjectAssignment {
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

export interface EmployeeFormData {
    id: string;
    managerId: string;
    genisysId: string;
    displayName: string;
    emailId: string;
    practice: Practice;
    experience: number;
    skills: string;
    projects:string;
    status:string;
    availability: number;
    billable: boolean;
    joiningDate: Date;
    terminationDate: Date;
    projectAssignmentList: ProjectAssignment[];
    employmentType: EMPLOYEE_TYPE;
    employmentPercentage: number;
}
export interface EmployeePercentAge {
  employmentPercentage: string | number;
  billable?: boolean[];
  practice?: Practice[];
  skills?: string;
}

