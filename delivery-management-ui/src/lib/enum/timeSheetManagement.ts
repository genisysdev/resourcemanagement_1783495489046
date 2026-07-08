// ---------- ENUMS ----------
export const TimesheetStatus: Record<string, string> = {
    "1": "Draft",
    "2": "Submitted",
    "3": "Approved",
    "4": "Rejected",
    "5": "Re-Applied"
};

export const LeaveTypes: Record<string, string> = {
    "1": "Restricted Holiday",
    "2": "Holiday",
    "3": "Sick Leave",
    "4": "Planned Leave",
    "5": "Half Day",
};

export const TaskTypes: Record<string, string> = {
    1: "Requirement Gathering",
    2: "Architecture / Design",
    3: "Development",
    4: "Testing",
    5: "Learning",
    6: "Training",
    7: "Interviews",
    8: "Deployment",
    9: "Mangement",
    10: "Infra Setup",
    11: "Others"
}