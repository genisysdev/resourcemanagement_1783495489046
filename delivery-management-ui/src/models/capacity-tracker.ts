export interface CapacityTracker {
    id: string;
    genisysId: string;
    displayName: string;
    project: string;
    month: number | null;
    year: number | null;
    billableHours: number;
    holidays: number;
    plannedLeaves: number;
    plannedHours: number;
    unPlannedLeaves: number;
    actualHours: number;
    variance: number;
    varience: number
}

export interface CapacityTrackerFormData {
    id: string;
    variance: string | number | readonly string[] | undefined;
    genisysId: string;
    displayName: string;
    project: string;
    month: number | null;
    year: number | null;
    billableHours: number;
    holidays: number;
    plannedLeaves: number;
    plannedHours: number;
    unPlannedLeaves: number;
    actualHours: number;
    varience: number;
}