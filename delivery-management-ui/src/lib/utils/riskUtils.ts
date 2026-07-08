import { DEPENDENCY_STATUS } from "@/lib/enum/riskEnum";

export const getRiskStatus = (status: DEPENDENCY_STATUS): string => {
    switch (status) {
        case DEPENDENCY_STATUS.Open:
        return "Open";
        case DEPENDENCY_STATUS.Resolved:
        return "Resolved";
        case DEPENDENCY_STATUS.Closed:
        return "Closed";
        default:
        return "Unknown risk";
    }
}

