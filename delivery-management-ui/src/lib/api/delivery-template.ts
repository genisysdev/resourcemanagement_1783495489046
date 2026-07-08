import axiosInstance from '@/lib/axiosInstance';
import { DeliveryTemplate } from "@/models/delivery-management/delivery-template";

export async function getDeliveryTemplates(): Promise<DeliveryTemplate[]> {
  try {
    const response = await axiosInstance.get("delivery-template");
    return response.data;
  } catch (error: any) {
    console.error("Error fetching delivery templates:", error);
    throw new Error("Error fetching delivery templates: " + error.message);
  }
}
