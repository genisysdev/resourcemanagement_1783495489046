export interface AllEmployeeData {
    genisysId: string;  
    displayName: string;
    prjRole:  string;
    prjName: string;
    prjMgr: string;
    employmentType: string;
    billable: string;
    allocation: string;
    unbilledStatus: string;
    category: string;
    prjEndDate: Date;
    prjStartDate: Date;
    terminationDate?: Date;
    isDeleted: boolean
}
