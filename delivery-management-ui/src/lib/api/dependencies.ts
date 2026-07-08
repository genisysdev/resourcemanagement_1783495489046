import axiosInstance from '@/lib/axiosInstance';
import { Dependency, DependencyFormData } from '@/models/dependencies';


export async function getDependencies(): Promise<Dependency[]> {
    try {
      const response = await axiosInstance.get("dependencies");
      return response.data;
    } catch (error) {
      throw new Error("Error fetching dependencies");
    }
  }

  export async function getDependenciesByProject(prjCode: string): Promise<Dependency[]> {
    try {
      const response = await axiosInstance.get("dependencies/" + prjCode);
      return response.data;
    } catch (error: any) {
      throw new Error("Error fetching dependencies by project");
    }
  }
  
  export async function saveDependency(dependency: DependencyFormData): Promise<Dependency> {
    try {
      const response = await axiosInstance.post("dependencies", dependency);
      return response.data;
    } catch (error) {
      throw new Error("Error saving dependency");
    }
  }
  
  export async function updateDependency(dependencyId: string, dependency: DependencyFormData): Promise<Dependency> {
    try {
      const response = await axiosInstance.put("dependencies/" + dependencyId, dependency);
      return response.data;
    } catch (error) {
      throw new Error("Error updating dependency");
    }
  }
  
  export const deleteDependency = async (dependencyId: string): Promise<Dependency> => {
    if (!dependencyId) {
      throw new Error("Dependency ID is required");
    }
  
    try {
      const response = await axiosInstance.delete("dependencies/" + dependencyId);
      return response.data;
    } catch (error) {
      throw new Error("Error deleting dependency");
    }
  };