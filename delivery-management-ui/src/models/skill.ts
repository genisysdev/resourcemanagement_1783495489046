import { SKILL_CATEGORY } from "@/lib/enum/skillEnum";
export interface Skill {
_id : string;
skillId : string;
skillName : string;
skillDesc : string;
skillCatg : SKILL_CATEGORY
}

export interface SkillFormData {
skillName : string;
skillDesc : string;
skillCatg : SKILL_CATEGORY
}