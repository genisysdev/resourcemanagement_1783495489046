import { DEPENDENCY_STATUS } from "@/lib/enum/riskEnum";

export interface Risk {
    riskId: string;
    prjId: string;
    prjCode: string;
    prjName: string;
    dateRaised: string;
    riskType: string;
    description: string;
    impactLevel: number;
    probabilityLevel: number;
    mitigationAction: string;
    contingencyPlan: string;
    update: string;
    status: DEPENDENCY_STATUS;
  }

export interface RiskFormData {
    prjId: string;
    prjCode: string;
    prjName: string;
    dateRaised: string;
    riskType: string;
    description: string;
    impactLevel: number;
    probabilityLevel: number;
    mitigationAction: string;
    contingencyPlan: string;
    update: string;
    status: DEPENDENCY_STATUS;
    
}


