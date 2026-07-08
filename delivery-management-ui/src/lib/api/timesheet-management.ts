import { ApproveTimeSheetPayload, CreateTimeSheetPayload, UpdateTimesheetPayload } from "@/models/timesheet-management";
import axiosInstance from "../axiosInstance"

export async function getProjectsFortimesheet(userId: string | null, filterType?: string) {
    try {
        let endpoint;
        if (userId) {
            endpoint = `/time-sheet/projects?forUser=${userId}`
        } else if (filterType) {
            endpoint = `/time-sheet/projects?filterType=${filterType}`
        } else {
            endpoint = `/time-sheet/projects`
        }
        const response = await axiosInstance.get(endpoint);
        return response.data
    } catch (error: any) {
        throw new Error('Error fetching projects for timesheet')
    }
}

export async function getTimesheet(startDate: string, endDate: string, prevStartDate?: string, prevEndDate?: string) {
    try {
        const response = await axiosInstance.get(`/time-sheet?startDate=${startDate}&endDate=${endDate}&prevStartDate=${prevStartDate}&prevEndDate=${prevEndDate}`);
        return response.data
    } catch (error) {
        throw new Error('Error fetching timesheet')
    }
}

export async function getTimesheetById(id: string) {
    try {
        const response = await axiosInstance.get(`/time-sheet/details/${id}`);
        return response.data
    } catch (error) {
        throw new Error('Error fetching timesheet by id')
    }
}

export async function createTimesheet(payload: CreateTimeSheetPayload) {
    try {
        const response = await axiosInstance.post("/time-sheet/apply", payload);
        return response.data
    } catch (error: any) {
        throw new Error("Error creating timesheet")
    }
}

export async function updateTimesheet(payload: UpdateTimesheetPayload) {
    try {
        const response = await axiosInstance.put("time-sheet/update", payload)
        return response.data
    } catch (error) {
        throw new Error("Error updating timesheet")
    }

}

export async function getSubmittedTimesheets(type: 'pending' | 'approved' | 'rejected') {
    try {
        const response = await axiosInstance.get(`/time-sheet/submitted/${type}`);
        return response.data
    } catch (error) {
        throw new Error("Error fetching timesheets")
    }
}

export async function getApprovedTimesheets() {
    try {
        const response = await axiosInstance.get(`/time-sheet/approved-sheets`);
        return response.data
    } catch (error) {
        throw new Error("Error fetching timesheets")
    }
}

export async function approveTimeSheet(payload: ApproveTimeSheetPayload) {
    try {

        const response = await axiosInstance.post('time-sheet/approve', payload);
        return response.data;

    } catch (error) {
        throw new Error("Error approving timesheet");
    }
}

export async function revokeTimesheet(payload: any) {
    try {
        const response = await axiosInstance.delete('time-sheet/revoke', { data: payload })
        return response.data
    } catch (error) {
        throw new Error("Error revoking timesheet")
    }
}

export async function getProjectWiseTimesheetReport(payload: any) {
    const { projectIds, fromDate, toDate, filterType } = payload;
    try {
        const response = await axiosInstance.get(
            `/time-sheet/report?projectIds=${projectIds}&fromDate=${fromDate}&toDate=${toDate}&filterType=${filterType}`,
            {
                responseType: "blob",
            }
        );
        return response;
    } catch (error: any) {
        throw error.response?.data || new Error("Error getting project wise timesheet report");
    }
}
