import axiosInstance from '@/lib/axiosInstance';
import { Project, ProjectFormData} from '@/models/project';
import { UserRole } from '@/lib/enum/userEnum';
import { User} from '@/models/user'


// Fetches all projects
export async function getAllProjects(): Promise<Project[]> {
  try {
    const res = await axiosInstance.get('projects/allprojects');
    return res.data;
  } catch (error) {
    console.error(`Error fetching Project:`, error);
    if (error instanceof Error) {
      throw new Error(`Error fetching Project: ${error.message}`);
    } else {
      throw new Error(`Error fetching Project: ${String(error)}`);
    }
  }
}
// Fetches all projects
export async function getProjects(): Promise<Project[]> {
    try {
      const res = await axiosInstance.get('projects');
      return res.data;
    } catch (error) {
      console.error(`Error fetching Project:`, error);
      if (error instanceof Error) {
        throw new Error(`Error fetching Project: ${error.message}`);
      } else {
        throw new Error(`Error fetching Project: ${String(error)}`);
      }
    }
  }
  
  // Updates an existing project 
  export async function updateProject(PrjCode: string, project: ProjectFormData): Promise<Project> {
    try {
      const response = await axiosInstance.put("projects/"+ PrjCode,project);
      return response.data;
    } catch (error) {
      console.error(`Error updating Project:`, error);
      if (error instanceof Error) {
        throw new Error(`Error updating Project: ${error.message}`);
      } else {
        throw new Error(`Error updating Project: ${String(error)}`);
      }
    }
  }
  
  // Add a new project
  export async function saveProject(project: ProjectFormData): Promise<Project> {
    try {
      const response = await axiosInstance.post("projects",project);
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
  
  // Deletes a specific project 
  export const deleteProject = async (id:string): Promise<Project> => {
    if (!id) {
      throw new Error('Invalid project ID');
    }
   
    try {
      const response = await axiosInstance.delete("projects/"+id);
      return response.data;
    } catch (error) {
      console.error(`Error deleting Project`, error);
      if (error instanceof Error) {
        throw new Error(`Error deleting Project: ${error.message}`);
      } else {
        throw new Error(`Error deleting Project: ${String(error)}`);
      }
    }
  };
  
  export async function getAppUsersByRole(role: UserRole = UserRole.PM): Promise<User[]> {
    try {
      const res = await axiosInstance.get(`appusers/app_user_by_role/${role}`);
      return res.data;
    } catch (error) {
      console.error(`Error fetching users for role: ${role}`, error);
      if (error instanceof Error) {
        throw new Error(`Error fetching users for role: ${role}: ${error.message}`);
      } else {
        throw new Error(`Error fetching users for role: ${role}: ${String(error)}`);
      }
    }
  }
  
  