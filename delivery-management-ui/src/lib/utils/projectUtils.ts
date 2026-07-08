import {
  PROJECT_CATEGORY,
  PROJECT_BILLING,
  ProjectBillableCategory,
  PROJECT_STATUS,
  PROJECT_ROLE,
} from "@/lib/enum/projectEnum";

export const getProjectCategory = (
  projectCategory: PROJECT_CATEGORY
): string => {
  switch (projectCategory) {
    case PROJECT_CATEGORY.Client:
      return "Client";
    case PROJECT_CATEGORY.Internal:
      return "Internal";
    default:
      return "Unknown Project Category";
  }
};

export const getProjectBilling = (projectBilling: PROJECT_BILLING): string => {
  switch (projectBilling) {
    case PROJECT_BILLING.NoBilling:
      return "Non Billable";
    case PROJECT_BILLING.TimeMaterial:
      return "Time & Material";
    case PROJECT_BILLING.FixedBid:
      return "Fixed Bid";
    default:
      return "Unknown Project Billing";
  }
};

export const getProjectBillableCategory = (
  projectBillableCategory: ProjectBillableCategory
): string => {
  switch (projectBillableCategory) {
    case ProjectBillableCategory.Billable:
      return "Billable";
    case ProjectBillableCategory.NonBillable:
      return "Non Billable";
    default:
      return "Unknown Project Billable Category";
  }
};

export const getProjectStatus = (projectBilling: PROJECT_STATUS): string => {
  switch (projectBilling) {
    case PROJECT_STATUS.Billed:
      return "Billed ";
    case PROJECT_STATUS.Internal:
      return "Internal";
    case PROJECT_STATUS.Blocked:
      return "Blocked";
    default:
      return "Unknown Project Status";
  }
};

export const getProjectRole = (projectRole: PROJECT_ROLE): string => {
  switch (projectRole) {
    case PROJECT_ROLE.AssociateProjectManager:
      return "Associate Project Manager";
    case PROJECT_ROLE.AssociateArchitect:
      return "Associate Architect";
    case PROJECT_ROLE.AssociateTechArchitect:
      return "Associate Tech Architect";
    case PROJECT_ROLE.AssociateTechLead:
      return "Associate Tech Lead";
    case PROJECT_ROLE.AutomationEngineer:
      return "Automation Engineer";
    case PROJECT_ROLE.Consultant:
      return "Consultant";
    case PROJECT_ROLE.Contract:
      return "Contract";
    case PROJECT_ROLE.DataArchitect:
      return "Data Architect";
    case PROJECT_ROLE.DBA:
      return "DBA";
    case PROJECT_ROLE.DevOps:
      return "Dev-ops";
    case PROJECT_ROLE.ETLDeveloper:
      return "ETL Developer";
    case PROJECT_ROLE.FullStackDeveloper:
      return "Full Stack Developer";
    case PROJECT_ROLE.iOSDeveloper:
      return "iOS Developer";
    case PROJECT_ROLE.JavaDeveloper:
      return "Java Developer";
    case PROJECT_ROLE.JrSoftwareDeveloper:
      return "Jr Software Developer";
    case PROJECT_ROLE.JrQAEngineer:
      return "Jr. QA Engineer";
    case PROJECT_ROLE.JrSoftwareEngineer:
      return "Jr. Software Engineer";
    case PROJECT_ROLE.JrTechArchitect:
      return "Jr. Tech Architect";
    case PROJECT_ROLE.JrTechLead:
      return "Jr. Tech Lead";
    case PROJECT_ROLE.Lateral:
      return "Lateral";
    case PROJECT_ROLE.LeadDeveloper:
      return "Lead Developer";
    case PROJECT_ROLE.ManagerCloudInfraService:
      return "Manager Cloud Infra Service";
    case PROJECT_ROLE.ModuleLead:
      return "Module Lead";
    case PROJECT_ROLE.OracleFunctionalConsultant:
      return "Oracle Functional Consultant";
    case PROJECT_ROLE.OracleNetsuite:
      return "Oracle Netsuite";
    case PROJECT_ROLE.OracleTechnicalConsultant:
      return "Oracle Technical Consultant";
    case PROJECT_ROLE.PowerBIDeveloper:
      return "Power BI Developer";
    case PROJECT_ROLE.PreSalesConsultant:
      return "PreSales Consultant";
    case PROJECT_ROLE.PrincipalArchitect:
      return "Principal Architect";
    case PROJECT_ROLE.ProgramManager:
      return "Program Manager";
    case PROJECT_ROLE.ProjectManager:
      return "Project Manager";
    case PROJECT_ROLE.S21Developer:
      return "S21 Developer";
    case PROJECT_ROLE.SeniorDirectorPracticeHead:
      return "Senior Director - Practice Head";
    case PROJECT_ROLE.SoftwareEngineer:
      return "Software Engineer";
    case PROJECT_ROLE.SolutionArchitect:
      return "Solution Architect";
    case PROJECT_ROLE.SrDeveloper:
      return "Sr Developer";
    case PROJECT_ROLE.SrFullStackDeveloper:
      return "Sr. Full Stack Developer";
    case PROJECT_ROLE.SrQAEngineer:
      return "Sr. QA Engineer";
    case PROJECT_ROLE.SrQALead:
      return "Sr. QA Lead";
    case PROJECT_ROLE.SrTechArchitect:
      return "Sr. Tech Architect";
    case PROJECT_ROLE.SrTechLead:
      return "Sr. Tech Lead";
    case PROJECT_ROLE.SVPDelivery:
      return "SVP - Delivery";
    case PROJECT_ROLE.SystemEngineer:
      return "System Engineer";
    case PROJECT_ROLE.TechLead:
      return "Tech Lead";
    case PROJECT_ROLE.TraineeSoftwareEngineer:
      return "Trainee - Software Engineer";
    default:
      return "Unknown Project Role";
  }
};
