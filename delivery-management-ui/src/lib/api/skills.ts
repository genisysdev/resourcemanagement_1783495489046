import axiosInstance from '@/lib/axiosInstance';
import { Skill,SkillFormData } from '@/models/skill';
import { mockSkills} from '@/lib/mock-data';

// Simulated API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getMockSkills(): Promise<Skill[]> {
    await delay(1000);
    return mockSkills;
}

export async function getSkills(): Promise<Skill[]> {
    try {
      const response = await axiosInstance.get("skills");
      return response.data;
    } catch (error) {
      throw new Error('Error fetching skills');
    }
  }
  
  export async function saveSkill(skill: SkillFormData): Promise<Skill> {
    try {
      const response = await axiosInstance.post("skills",skill);
      return response.data;
    } catch (error) {
      throw new Error('Error saving Skill');
    }
  }
  
  export async function updateSkill(SkillId: string, skill: SkillFormData): Promise<Skill> {
    try {
      const response = await axiosInstance.put("skills/"+SkillId, skill);
      return response.data.skill;
    } catch (error) {
      throw new Error('Error updating Skill');
    }
  }
  
  export const deleteSkill = async (SkillId: string): Promise<Skill> => {
    if (!SkillId) {
      throw new Error('Skill ID is required');
    }
  
    try {
      const response = await axiosInstance.delete("skills/"+SkillId);
      return response.data;
    } catch (error) {
      throw new Error('Error deleting Skill');
    }
  };