export interface WeeklyUpdates {
  prjCode: string;
  rag: number;
  overview: string;
  currentStatus: string;
  keyTarget: string;
  prjWkUpdateId: string;
  keyAcheivements: string;
  issues: string;
  nextMileStone: string;
  weekStartDate : string;
  weekEndDate : string;
  isSubmittedStatusReport: boolean;
  isTimesheetSubmittedLastWeek: boolean;
  isTimesheetSubmittedLastMonth: boolean;
  isInvoiceSubmittedLastMonth: boolean;
}

export interface ProjectUpdate {
  _id: string;
  prjCode: string;
  rag: number;
  overview: string;
  currentStatus: string;
  keyAcheivements: string;
  keyTarget : string,
  nextMileStone : string,
  issues: string;
  isDeleted: boolean;
  prjWkUpdateId: string;
  createdAt: string; 
  updatedAt: string;
  weekStartDate : string;
  weekEndDate : string;
  prjMgrName : string;
  isSubmittedStatusReport: boolean;
  isTimesheetSubmittedLastWeek: boolean;
  isTimesheetSubmittedLastMonth: boolean;
  isInvoiceSubmittedLastMonth: boolean;
}

export interface WeeklyUpdateFormData {
  projectName: string;
  prjCode: string;
  prjId: string;
  rag: string;
  overview: string;
  currentStatus: string;
  keyTarget: string;
   prjWkUpdateId:string;
  keyAchievements: string;
  issues: string;
  nextMileStone: string;
  startDate: string;
  endDate: string;
  weekStartDate: string;
  weekEndDate: string;
  prjMgrName: string;
  createdAt: string;
  isSubmittedStatusReport: boolean;
  isTimesheetSubmittedLastWeek: boolean;
  isTimesheetSubmittedLastMonth: boolean;
  isInvoiceSubmittedLastMonth: boolean;
}

