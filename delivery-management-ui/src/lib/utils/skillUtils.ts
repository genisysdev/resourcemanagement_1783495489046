import { SKILL_CATEGORY , SKILL_PROEFFICIENCY } from "@/lib/enum/skillEnum";

export const getSkillCategory = (category: SKILL_CATEGORY): string => {
    switch (category) {
        case SKILL_CATEGORY.WebDevelopment:
        return "Web Development";
        case SKILL_CATEGORY.DevOps:
        return "DevOps";
        case SKILL_CATEGORY.ManualTesting:
        return "Manual Testing";
        case SKILL_CATEGORY.AutomationTesting:
        return "Automation Testing";
        case SKILL_CATEGORY.MachineLearning:
        return "Machine Learning";
        case SKILL_CATEGORY.BusinessIntelligence:
        return "Business Intelligence";
        case SKILL_CATEGORY.DataWarehouse:
        return "Data Warehouse";
        case SKILL_CATEGORY.RoboticProcessAutomation:
        return "Robotic Process Automation";
        case SKILL_CATEGORY.CloudTechnology:
        return "Cloud Technology";
        case SKILL_CATEGORY.ProgrammingLanguage:
        return "Programming Language";
        case SKILL_CATEGORY.NotTechnology:
        return "Not Technology";
        case SKILL_CATEGORY.Database:
        return "Database";
        case SKILL_CATEGORY.LowCodePlatform:
        return "Low Code Platform";
        case SKILL_CATEGORY.NoCodePlatform:
        return "No Code Platform";
        case SKILL_CATEGORY.IntegrationPlatformasaService:
        return "Integration Platformas as Service";
        case SKILL_CATEGORY.OfficeTools:
        return "Office Tools";
        case SKILL_CATEGORY.Documentation:
        return "Documentation";
        default:
        return "Unknown Skill";
    }
}

export const getSkillProficiency = (skillLevel: SKILL_PROEFFICIENCY): string =>{
    switch (skillLevel) {
        case SKILL_PROEFFICIENCY.Beginner:
        return "Beginner";
        case SKILL_PROEFFICIENCY.Proficent:
        return "Proficent";
        case SKILL_PROEFFICIENCY.Expert:
        return "Expert";
        default:
        return "Unknown Skill Proefficiency";
    }
}

