import { SKILL_PROEFFICIENCY } from "@/lib/enum/skillEnum";
export interface PersonalSkill {
_id : string;
personnelSkillId:string
skillId : string;
skillName : string;
skillExp : number;
skillLevel:SKILL_PROEFFICIENCY;
}

export interface PersonalSkillFormData {
personnelSkillId:string
skillId : string;
skillExp : number;
skillLevel:SKILL_PROEFFICIENCY;
}