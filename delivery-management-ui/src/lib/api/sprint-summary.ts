import axiosInstance from '@/lib/axiosInstance';
import { SprintSummary, SprintSummaryFormData } from '@/models/sprint-summary';

export async function getSprintsForProject(prjCode: string): Promise<SprintSummary[]> {
    try {
      const response = await axiosInstance.get("sprint-summary/" + prjCode);
      return response.data;
    } catch (error: any) {
      throw new Error(`Error fetching sprints for project code: ${prjCode}`);
    }
  }
  
  export async function getSprints(): Promise<SprintSummary[]> {
    try {
      const response = await axiosInstance.get("sprint-summary");
      return response.data;
    } catch (error: any) {
      throw new Error('Error fetching sprint summaries');
    }
  }
  
  export async function saveSprint(sprint: SprintSummaryFormData): Promise<SprintSummary> {
    try {
      const response = await axiosInstance.post("sprint-summary", sprint);
      return response.data;
    } catch (error: any) {
      throw new Error('Error saving sprint summary');
    }
  }
  
  export async function updateSprint(sprintSummaryId: string, sprint: SprintSummaryFormData): Promise<SprintSummary> {
    try {
      const response = await axiosInstance.put("sprint-summary/" + sprintSummaryId, sprint);
      return response.data;
    } catch (error: any) {
      throw new Error('Error updating sprint summary');
    }
  }
  
  export const deleteSprintSummary = async (sprintSummaryId: string): Promise<SprintSummary> => {
    if (!sprintSummaryId) {
      throw new Error('Sprint summary ID is required');
    }
  
    try {
      const response = await axiosInstance.delete("sprint-summary/" + sprintSummaryId);
      return response.data;
    } catch (error: any) {
      throw new Error('Error deleting sprint summary');
    }
  };