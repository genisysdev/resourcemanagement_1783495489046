import { EMPLOYEE_TYPE } from "@/lib/enum/employmentTypeEnum";

export const getEmployeeType = (status: EMPLOYEE_TYPE): string => {
    switch (status) {
        case EMPLOYEE_TYPE.Permanent:
        return "Permanent";
        case EMPLOYEE_TYPE.Contract:
        return "Contract";
        default:
        return "Unknown Employee Type";
    }
}

