import axiosInstance from "../axiosInstance";
import { WeeklyUpdates } from "@/models/WeeklyUpdates";

export const createWeeklyUpdate = async (weeklyUpdate: WeeklyUpdates): Promise<WeeklyUpdates> => {
  try {
    const { prjWkUpdateId, ...weeklyUpdateWithoutWeekId } = weeklyUpdate;
    const response = await axiosInstance.post("projectweeklyupdates", weeklyUpdateWithoutWeekId);
    return response.data;
  } catch (error) {
    console.error(`Error creating Weekly Update:`, error);
    if (error instanceof Error) {
      throw new Error(`Error creating Weekly Update: ${error.message}`);
    } else {
      throw new Error(`Error creating Weekly Update: ${String(error)}`);
    }
  }
}

export const getWeeklyUpdate = async(prjCode : string) => {
  try{
    const response = await axiosInstance.get(`projectweeklyupdates/${prjCode}`);
    return response.data
  }catch(error){
    console.error('error getting weelky data',error);
    if (error instanceof Error) {
      throw new Error(`Error creating Weekly Update: ${error.message}`);
    } else {
      throw new Error(`Error creating Weekly Update: ${String(error)}`);
    }
  }
}

export const updateWeeklyUpdate = async (weeklyUpdate: WeeklyUpdates,prjWkUpdateId:string): Promise<WeeklyUpdates> => {
  try {
    const response = await axiosInstance.put(`projectweeklyupdates/`, {weeklyUpdate,prjWkUpdateId});
    return response.data;
  } catch (error) {
    console.error(`Error creating Weekly Update:`, error);
    if (error instanceof Error) {
      throw new Error(`Error creating Weekly Update: ${error.message}`);
    } else {
      throw new Error(`Error creating Weekly Update: ${String(error)}`);
    }
  }
}

export const getTeamData = async (value : string): Promise<WeeklyUpdates[]> => {
  try {
    const response = await axiosInstance.get(`projectweeklyupdates/team/${value}`);
    return response.data.teamMembers;
  } catch (error) {
    console.error(`Error fetching Weekly Updates:`, error);
    if (error instanceof Error) {
      throw new Error(`Error fetching Weekly Updates: ${error.message}`);
    } else {
      throw new Error(`Error fetching Weekly Updates: ${String(error)}`);
    }
  }
}