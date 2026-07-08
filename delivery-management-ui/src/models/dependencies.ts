import { DEPENDENCY_STATUS } from "@/lib/enum/dependencyEnum";

export interface Dependency {
  _id : string;
  dependencyId: string;
  dependencyDescription: string;
  owner: string;
  status: DEPENDENCY_STATUS
  prjCode: string;
  createdDate: Date;
  closedDate: Date;
  estimatedTimeOfArrival : Date
}

export interface DependencyFormData {
  dependencyDescription: string;
  owner: string;
  status: DEPENDENCY_STATUS
  prjCode: string;
  createdDate: Date;
  closedDate: Date;
  estimatedTimeOfArrival: Date
}

