import axiosInstance from '@/lib/axiosInstance';
import { PersonalSkill, PersonalSkillFormData } from '@/models/personal_skill';

export async function getPersonalSkill(): Promise<PersonalSkill[]> {
    try {
        const {data : response} = await axiosInstance.get("personnelskills");
        return response
    } catch (error) {
        throw new Error('Error fetching skills');
    }
}

export async function savePersnalSkill(personalSkill: PersonalSkillFormData): Promise<PersonalSkill> {
    try {
        const {data : response} = await axiosInstance.post("personnelskills",personalSkill);
        return response.data;
    } catch (error) {
        throw new Error('Error saving Skill');
    }
}

export async function updatePersonalSkill(prSkillID: string, PersonalSkill: PersonalSkillFormData): Promise<PersonalSkill> {
    try {
        const {data : response} = await axiosInstance.put("personnelskills/"+prSkillID, PersonalSkill);
        return response.data;
    } catch (error) {
        throw new Error('Error updating Skill');
    }
}


export const deleteSkill = async (personnelSkillId: string): Promise<PersonalSkill> => {
    if (!personnelSkillId) {
      throw new Error('Personal Skill ID is required');
    }
  
    try {
      const response = await axiosInstance.delete("personnelskills/"+personnelSkillId);
      return response.data;
    } catch (error) {
      throw new Error('Error deleting Skill');
    }
  };