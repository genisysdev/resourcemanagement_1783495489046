import axiosInstance from "../axiosInstance";
import { Risk, RiskFormData } from "@/models/risk";


export const getRiskData = async (): Promise<Risk[]> => {
    try {
        const response = await axiosInstance.get('risks');
        return response.data;
    } catch (error: any) {
        console.error("Error fetching risk data:", error.response?.message || error.message);
        throw error;
    }
};

export const getRiskDataById = async (id: string) => {
    try {
        const response = await axiosInstance.get(`risks/${id}`);
        return response.data;
    }
    catch (error) {
        console.error("Error fetching risk data by ID:", error);
        throw error;
    }
};

export const saveRiskData = async (data: RiskFormData): Promise<Risk> => {
    try {
        const response = await axiosInstance.post("risks", data);
        return response.data;
    } catch (error: any) {
        console.error("Error saving risk data:", error);
        throw error;
    }
}

export const updateRiskData = async (id: string, data: RiskFormData): Promise<Risk> => {
    try {
        const response = await axiosInstance.put(`risks/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error updating risk data:", error);
        throw error;
    }
};

export const deleteRiskData = async (id: string): Promise<void> => {
    try {
        await axiosInstance.delete(`risks/${id}`);
    } catch (error) {
        console.error("Error deleting risk data:", error);
        throw error;
    }
};
