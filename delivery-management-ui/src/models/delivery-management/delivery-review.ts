export interface DeliveryProjectTemplates {
     assignmentId: string,
        reviewBy: string,
        prjName: string
}
export interface DeliveryReviewResponse {
  prjName: string;
  message: string;
  data: {
    sections: {
      [sectionId: string]: Section;
    };
  };
}

export interface Section {
  name: string;
  checklist: {
    [itemId: string]: ChecklistItem;
  };
  ragStatus: number;
}

export interface ChecklistItem {
  description: string;
  matrix: string;
  isChecked: boolean;
}
export interface DeliveryReviewChecklistUpdate {
  deliveryAssignmentId: string;
  sections: Record<string, DeliveryReviewSectionUpdate>;
}

export interface DeliveryReviewSectionUpdate {
  ragStatus: number; // Typically 1 = Red, 2 = Amber, 3 = Green
  checklist: Record<string, boolean>; // checklist item ID => isChecked
}

export interface ProjectAssignment {
  projectName:string;
  projectId: string;
  assignedTo: string;  
  reviewBy: string;    
  reviewDate: string;    
  id: string;        
}
