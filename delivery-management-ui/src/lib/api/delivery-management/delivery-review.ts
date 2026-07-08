import axiosInstance from "@/lib/axiosInstance";
import { DeliveryReviewChecklistUpdate, DeliveryReviewResponse } from "@/models/delivery-management/delivery-review";

export async function getDeliveryReview(deliveryAssignmentId:string): Promise<DeliveryReviewResponse> {
  try {
    const response = await axiosInstance.get(`delivery-review/${deliveryAssignmentId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error fetching delivery review:", error);
    throw new Error("Error fetching delivery review: " + error.message);
  }
}
export async function saveDeliveryReview(data:DeliveryReviewChecklistUpdate): Promise<DeliveryReviewChecklistUpdate> {
  try {
    const response = await axiosInstance.post(`delivery-review`,data);
    return response.data;
  } catch (error: any) {
    console.error("Error saving delivery review:", error);
    throw new Error("Error saving delivery review: " + error.message);
  }
}