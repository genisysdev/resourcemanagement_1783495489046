import axiosInstance from '@/lib/axiosInstance';
import { AllocatedProject, Allocation,AllocationFormData } from '@/models/allocation';

// Fetches all project assignments
export async function getAllocation(): Promise<Allocation[]> {
  try {
    const res = await axiosInstance.get('projectassignments');
    return res.data;
  } catch (error: any) {
    throw new Error('Error fetching project allocations');
  }
}

// Deletes a specific project assignment by its ID
export const deleteAllocation = async (prjAssId: string): Promise<Allocation> => {
  if (!prjAssId) {
    throw new Error('ID is required');
  }

  try {
    const response = await axiosInstance.delete("projectassignments/"+prjAssId);
    return response.data;
  } catch (error) {
    throw new Error('Error deleting project allocation');
  }
};

// Add new project assignment
export async function saveAllocation(allocation: AllocationFormData): Promise<Allocation> {
  try {
    const response = await axiosInstance.post("projectassignments",allocation);
    return response.data.data;
  } catch (error) {
    throw new Error('Error saving project allocation');
  }
}

// Updates an existing project
export async function updateProjectAllocation(PrjCode: string, allocation: AllocationFormData): Promise<Allocation> {
  try {
    const response = await axiosInstance.put("projectassignments/"+ PrjCode,allocation);
    return response.data;
  } catch (error) {
    throw new Error('Error updating Project');
  }
}

// Fetches project assigment and system status
export async function getAllocationByEmployeeId(employeeId: string): Promise<AllocatedProject | null> {
  try {
    const {data : response} = await axiosInstance.get(`projectassignments/employee/${employeeId}`);
    return response;
  } catch (error: any) {
    throw new Error('Error fetching project allocations');
  }
}
