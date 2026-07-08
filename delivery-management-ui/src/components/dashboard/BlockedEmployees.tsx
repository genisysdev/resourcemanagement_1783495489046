import { EmployeeAllocationFilter } from "./EmployeeAllocationFilter";
import { EMP_FILTER_TYPE } from "@/lib/enum/dashboard";

export const BlockedEmployees = () => {
    return (
        <div className="mt-4">
            <EmployeeAllocationFilter filterBy={EMP_FILTER_TYPE.Blocked} />
        </div>
    );
};
