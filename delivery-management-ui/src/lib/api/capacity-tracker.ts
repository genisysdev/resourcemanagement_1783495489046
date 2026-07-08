import axiosInstance from '../axiosInstance';
import { CapacityTracker, CapacityTrackerFormData } from '@/models/capacity-tracker';

export async function getCombinedCapacity({ project, year, month }: { project: string; year: string; month: string }) {
    try {
      const decodedProject = decodeURIComponent(project); 
      const encodedProject = encodeURIComponent(decodedProject); 
  
      let url = `capacity?`;
  
      if (encodedProject) url += `project=${encodedProject}&`;
      if (year) url += `year=${year}&`;
      if (month) url += `month=${month}&`;
  
      url = url.endsWith('&') ? url.slice(0, -1) : url;
  
      const response = await axiosInstance.get(url);
  
      return response.data;
    } catch (error) {
      console.error("Error fetching data:", error);
      throw error;
    }
  }
  
  export async function saveCapacity(capacity: CapacityTrackerFormData): Promise<CapacityTracker> {
    try {
      const response = await axiosInstance.post('capacity', capacity);
      return response.data;
    } catch (error) {
      console.error('Error saving Capacity:', error);
      return Promise.reject(error);
      // throw new Error('Error saving Capacity');
    }
  }
  
  export async function updateCapacity(genisysId: string, capacity: CapacityTrackerFormData): Promise<CapacityTracker> {
    try {
      const response = await axiosInstance.put('capacity/' + genisysId, capacity);    
      return response.data.capacity;
    } catch (error) {
      console.error('Error updating Capacity:', error);
      throw new Error('Error updating Capacity');
    }
  }
  
  export const deleteCapacity = async (genisysId: string): Promise<CapacityTrackerFormData> => {
    if (!genisysId) {
      throw new Error('Employee Id is required');
    }
    try {
      const response = await axiosInstance.delete('capacity/' + genisysId);
      return response.data;
    } catch (error) {
      console.error('Error deleting Employee Capacity:', error);
      throw new Error('Error deleting Employee Capacity');
    }
  };