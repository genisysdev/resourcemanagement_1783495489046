import { PROJECT_BILLING,PROJECT_CATEGORY } from "@/lib/enum/projectEnum";

export interface Project {
    prjCode:string;
    prjName:string;
    prjStartDt:Date;
    prjCloseDt:Date;
    prjType:PROJECT_CATEGORY;
    prjMgr:string;
    prjMgrId:string;
    accManager:string;
    custName:string;
    prjBillModel:PROJECT_BILLING;
    cntctPrsn:string;
    prjId:string,
    isDeleted:boolean;
}

export interface ProjectFormData {
    prjCode:string;
    prjName:string;
    prjStartDt:Date;
    prjCloseDt:Date;
    prjType:PROJECT_CATEGORY;
    accManager:string;
    prjMgr:string;
    prjMgrId:string;
    custName:string;
    prjBillModel:PROJECT_BILLING;
    cntctPrsn:string;
}

  