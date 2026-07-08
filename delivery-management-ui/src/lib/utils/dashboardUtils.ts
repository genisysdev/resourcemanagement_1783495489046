import { EMP_FILTER_TYPE } from "@/lib/enum/dashboard";

export const getEmpFilterType = (status: EMP_FILTER_TYPE): string => {
    switch (status) {
        case EMP_FILTER_TYPE.NonBillable:
        return "Non Billable";
        case EMP_FILTER_TYPE.Unassigned:
        return "Unassigned/Available";
        case EMP_FILTER_TYPE.Exit:
        return "Exit";
        case EMP_FILTER_TYPE.FullyBilled:
        return "100% Billed";
        case EMP_FILTER_TYPE.PartiallyBilled:
        return "Partially Billed";
        case EMP_FILTER_TYPE.Blocked:
        return "Blocked";
        case EMP_FILTER_TYPE.Internal:
        return "Internal";
        case EMP_FILTER_TYPE.BilledResigned:
        return "Billed Resigned";
        case EMP_FILTER_TYPE.UnbilledResigned:
        return "Exit/Resigned";
        case EMP_FILTER_TYPE.Unbilled:
        return "Unbilled";
        default:
        return "Unknown Filter Type";
    }
}

