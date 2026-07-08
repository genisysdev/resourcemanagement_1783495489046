export interface SprintSummary {
    _id : string;
    sprintSummaryId: string;
    prjCode: string;
    release: string;
    sprint: string;
    startDate: Date;
    endDate: Date;
    userStoriesPlanned: number;
    userStoriesCompleted: number;
    storyPointsPlanned: number;
    storyPointsCompleted: number;
    estimatedHours: number;
    spentHours: number;
    remainingHours: number;
    openBugs: number;
    backlogGrooming: string;
    remarks: string;
    createdAt: string
  }
  
  export interface SprintSummaryFormData {
    prjCode: string;
    release: string;
    sprint: string;
    startDate: Date;
    endDate: Date;
    userStoriesPlanned: number;
    userStoriesCompleted: number;
    storyPointsPlanned: number;
    storyPointsCompleted: number;
    estimatedHours: number;
    spentHours: number;
    remainingHours: number;
    openBugs: number;
    backlogGrooming: string;
    remarks: string;
  }
  