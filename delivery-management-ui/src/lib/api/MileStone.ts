import axiosInstance from "../axiosInstance";

export const getMilestones = async (prjCode = '', status = '') => {
  try {
    const params = new URLSearchParams();
    if (prjCode) params.append('prjCode', prjCode);
    if (status) params.append('status', status);

    const queryString = params.toString();
    const url = `projectMilestone${queryString ? `?${queryString}` : ''}`;

    const response = await axiosInstance.get(url);
    return response.data
  } catch (error) {
    console.error('Error fetching milestones:', error);
    throw error;
  }
};

export const getMilestoneById = async (id: any) => {
  try {
    const response = await axiosInstance.get(`projectMilestone/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error', error);
    return Promise.reject(error);
  }
};

export const createMilestone = async (milestoneData: any) => {
  try {
    const response = await axiosInstance.post(`projectMilestone`, milestoneData);
    return response.data;
  } catch (error) {
    console.error('Error updating MileStone:', error);
    throw new Error('Error updating MileStone');
  }
};

export const updateMilestoneById = async (milestoneData: any, id: string) => {
  try {
    const response = await axiosInstance.put(`projectMilestone/${id}`, milestoneData);
    console.log(response.data)
    console.log(response.data)
    return response.data;
  } catch (error) {
    console.error('Error updating MileStone:', error);
    throw new Error('Error updating MileStone');
  }
};

export const deleteMilestone = async (milestoneId: any) => {
  if (!milestoneId) {
    throw new Error('Milestone Id is required');
  }
  try {
    const response = await axiosInstance.delete(`projectMilestone/${milestoneId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting MileStone:', error);
    throw new Error('Error deleting MileStone');
  }
};