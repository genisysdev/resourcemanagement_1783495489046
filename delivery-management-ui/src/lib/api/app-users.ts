import { UserContext } from '@/models/user-models';
import  { AppUser, AppUserFormData } from '../../models/app-user';
import axiosInstance from '../axiosInstance';
import { delay } from '../utils';

export async function getAppUsers(): Promise<AppUser[]> {
  try {
    const response = await axiosInstance.get("appusers");
    return response.data;
  } catch (error: any) {
    console.error('Error fetching app users:', error);
    throw new Error('Error fetching app users: ' + error.message);
  }
}

export async function getCheckAccess(): Promise<UserContext> {
  try {
    const response = await axiosInstance.get("appusers/check-access");
    return response.data;
  } catch (error: any) {
    console.error('Error fetching app users:', error);
    throw new Error('Error fetching app users: ' + error.message);
  }
}

export async function checkEmailExists(email: string): Promise<boolean> {
  await delay(500);
  return email === 'emailemail.com';
}

export async function addAppUsers(appUserFormData: AppUserFormData): Promise<AppUser> {
  try {
    const response = await axiosInstance.post("appusers", appUserFormData);
    return response.data.user;
  } catch (error: any) {
    console.error('Error saving AppUser:', error);
    throw new Error('Error saving app users: ' + error.message);
  }
}

export async function updateAppUser(_id: string, appuser: AppUserFormData): Promise<AppUser> {
  try {
    const response = await axiosInstance.put("appusers/" + _id, appuser);
    return response.data.appuser;
  } catch (error: any) {
    console.error('Error updating AppUser:', error);
    throw new Error('Error updating app user: ' + error.message);
  }
}

export const deleteAppUser = async (_id: string): Promise<AppUser> => {
  if (!_id) {
    throw new Error('User ID is required');
  }
  try {
    const response = await axiosInstance.delete("appusers/" + _id);
    return response.data;
  } catch (error: any) {
    console.error('Error deleting AppUser:', error);
    throw new Error('Error deleting app user: ' + error.message);
  }
};