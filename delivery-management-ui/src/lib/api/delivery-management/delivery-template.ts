import axiosInstance from '@/lib/axiosInstance';
import { ChecklistItem, DeliveryTemplates, ProjectManagementChecklist, UpdateTemplatePayload } from '@/models/delivery-management/delivery';


// Fetches  Delivery Templates
export async function getDeliveryTemplates(): Promise<DeliveryTemplates[]> {
  try {
    const res = await axiosInstance.get('delivery-template');
    return res.data;
  } catch (error) {
    console.error(`Error fetching Templates:`, error);
    if (error instanceof Error) {
      throw new Error(`Error fetching Templates: ${error.message}`);
    } else {
      throw new Error(`Error fetching Templates: ${String(error)}`);
    }
  }
}

// Add a new Delivery Template
export async function saveDeliveryTemplates(template: ProjectManagementChecklist): Promise<ChecklistItem> {
  try {
    const response = await axiosInstance.post("delivery-template/create", template);
    return response.data;
  } catch (error) {
    console.error(`Error saving Project`, error);
    if (error instanceof Error) {
      throw new Error(`Error saving Project: ${error.message}`);
    } else {
      throw new Error(`Error saving Project: ${String(error)}`);
    }
  }
}

// get template by id
export async function getDeliveryTemplatesById(deliveryTemplateId: string): Promise<ProjectManagementChecklist[]> {
  try {
    const res = await axiosInstance.get(`delivery-template/${deliveryTemplateId}`);
    return res.data;
  } catch (error) {
    console.error(`Error fetching Templates:`, error);
    if (error instanceof Error) {
      throw new Error(`Error fetching Templates: ${error.message}`);
    } else {
      throw new Error(`Error fetching Templates: ${String(error)}`);
    }
  }
}

// update the template
export async function updateDeliveryTemplateById(deliveryTemplateId: string,
  data: UpdateTemplatePayload): Promise<ProjectManagementChecklist[]> {
  try {
    const res = await axiosInstance.put(`delivery-template/${deliveryTemplateId}`, data);
    return res.data;
  } catch (error) {
    console.error(`Error fetching Templates:`, error);
    if (error instanceof Error) {
      throw new Error(`Error fetching Templates: ${error.message}`);
    } else {
      throw new Error(`Error fetching Templates: ${String(error)}`);
    }
  }
}

// delete the template
export async function deleteTemplateById(
  data: { deliveryTemplateId: string }
): Promise<{ message: string }> {
  try {
    console.log("deleteTemplateById", data);
    const res = await axiosInstance.put('delivery-template/delete', data); // <-- Make sure the path matches backend route
    return res.data;
  } catch (error) {
    console.error(`Error deleting template:`, error);
    if (error instanceof Error) {
      throw new Error(`Error deleting template: ${error.message}`);
    } else {
      throw new Error(`Error deleting template: ${String(error)}`);
    }
  }
}

