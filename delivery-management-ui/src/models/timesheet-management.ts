import { TimesheetStatus } from "@/lib/enum/timeSheetManagement";

export interface ApplyTimesheetProps {
    mode: "employee" | "manager";
    initialTimesheet?: Timesheet | null;
    userIdForProjects?: string | null;
    initialWeekStart?: Date;
    initialWeekEnd?: Date;
    fetchSubmittedTimesheets?: () => void
}

export type TimesheetRow = {
    id: string;
    type: "project";
    projectId: string;
    billable: boolean;
    hours: number[];
    prjName?: string;
    taskType: string;
};

export type TaskRow = {
    id: string;
    taskType: string;
    hours: (number | string)[];
    billable: boolean;
};

export type ProjectGroup = {
    id: string;
    projectId: string;
    rows: TaskRow[];
};

export type TimesheetLeaveRow = {
    id: string;
    leaveType: string;
    billable: boolean;
    hours: number[];
};

export type Timesheet = {
    startDate: string;
    endDate: string;
    timeSheet: {
        logs: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        taskType: string;
                        billable: boolean;
                        hours: string;
                    };
                };
            };
            prjName?: string;
            taskType: string;
        }[];
        leave: {
            type: string; // numeric key as string
            [key: string]: any;
        }[];
        ot: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        taskType: string;
                        billable: boolean;
                        hours: string;
                    };
                };
            };
            prjName?: string;
            // taskType: string;
        }[];
    };
    status: keyof typeof TimesheetStatus;
    appliedOn: string;
    id: string;
    employeeName?: string;
    forUser?: string;
    timeSheetId?: string;
    rejectComment?: string
};

export type GetTimesheetResponse = {
    timeSheets: Timesheet[];
};

export type CreateTimeSheetPayload = {
    startDate: string;
    endDate: string;
    timeSheet: {
        logs: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        ot: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        leave: {
            type: string; // numeric key as string
            [key: string]: any;
        }[];
    };
    isDraft?: boolean;
};

export type UpdateTimesheetPayload = {
    timeSheetId: string;
    timeSheet?: {
        logs: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        ot: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        leave: {
            type: string; // numeric key as string
            [key: string]: any;
        }[];
    };
    isDraft?: boolean;
    isSubmit?: boolean;
    isApproving?: boolean;
    isRejecting?: boolean;
    rejectComment?: string;
};

export type Project = {
    id: string;
    name: string;
    prjType: number
};

export type ApproveTimeSheetPayload = {
    startDate: string;
    endDate: string;
    timeSheet: {
        logs: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        ot: {
            projectId: string;
            day: {
                [key: string]: {
                    [key: string]: {
                        billable: boolean;
                        hours: string;
                    };
                };
            };
        }[];
        leave: {
            type: string; // numeric key as string
            [key: string]: any;
        }[];
    };
    timeSheetId: string;
    forUser: string;
    appliedOn: string;
};
