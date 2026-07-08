import { UserRole } from "@/lib/enum/userEnum";

export interface UserScope {
  canAccessDashboard: boolean;
  canAccessDirectReportees: boolean;
  canAccessAllocations: boolean;
  canAccessProjects: boolean;
  canAccessPersonalSkills: boolean;
  canAccessReport: boolean;
  canAccessSkillMaster: boolean;
  canAccessAllocationReport: boolean;
  canAccessRisk: boolean;
  canAccessSprintSummary: boolean;
  canAccessDependencies: boolean;
  canAccessCapacityTracker: boolean;
  canManageAccess: boolean;
  canAccessResourceView: boolean;
  //NPLB Review
  canAccessTemplateManagement: boolean;
  canAccessNplbAssignReview: boolean;
  canAccessNplbProjectReview: boolean;
  canAccessNplbReviewSummary: boolean
  // Timesheet specific
  canApplyForTimesheet: boolean;
  canApproveTimesheet: boolean;
  canDownloadTimesheetReport: boolean;
}

export interface UserContext {
  scopes: UserScope;
  role: UserRole;
  canManageAccess: boolean;
}