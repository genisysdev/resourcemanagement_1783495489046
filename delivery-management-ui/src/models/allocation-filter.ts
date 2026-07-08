import { PROJECT_ROLE, PROJECT_STATUS } from "@/lib/enum/projectEnum"

export interface AllocationFilteredData {
    prjCode?: string,
    prjName: string,
    genisysId: string,
    displayName: string,
    allocation: number,
    status?: PROJECT_STATUS,
    startDate: Date,
    endDate: Date,
    prjRole?: PROJECT_ROLE,
    prjAssId?:number
}