import { DEPENDENCY_STATUS } from "@/lib/enum/dependencyEnum";

export const getDependencyStatus = (status: DEPENDENCY_STATUS): string => {
    switch (status) {
        case DEPENDENCY_STATUS.Open:
        return "Open";
        case DEPENDENCY_STATUS.InProgress:
        return "In Progress";
        case DEPENDENCY_STATUS.Closed:
        return "Closed";
        default:
        return "Unknown Dependency";
    }
}

