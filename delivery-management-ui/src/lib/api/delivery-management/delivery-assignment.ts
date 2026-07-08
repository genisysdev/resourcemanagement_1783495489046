import axiosInstance from "@/lib/axiosInstance";
import { ProjectAssignment } from "@/models/delivery-management/delivery-review";

export async function getDeliveryManagement(): Promise<[]> {
  try {
    const response = await axiosInstance.get("delivery-assignment");
    return response.data;
  } catch (error: any) {
    console.error("Error fetching delivery templates:", error);
    throw new Error("Error fetching delivery templates: " + error.message);
  }
}

export async function getAllAssignments(): Promise<ProjectAssignment[]> {
  try {
    const response = await axiosInstance.get(`delivery-assignment/all`);
    return response.data;
  } catch (error: any) {
    console.error("Error fetching delivery review:", error);
    throw new Error("Error fetching delivery review: " + error.message);
  }
}