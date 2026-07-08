export interface ChecklistItem {
  description: string;
  matrix?: string;
  isChecked?: boolean;
}

export interface SectionData {
  name: string;
  checklist: {
    [key: string]: ChecklistItem; // key is typically a number as a string
  };
}
export interface Section {
  quality: number;
  remarks: string;
  checklist: {
    [key: string]: ChecklistItem;
  };
  colors: {
    green: string;
    amber: string;
    red: string;
  };
  selectedColor?: 'green' | 'amber' | 'red' | 'none';
}

export interface ProjectDeliveryData {
  prjCode: string;
  isExists?: boolean;
  deliveryDetails: {
    [sectionName: string]: Section;
  };
}

export interface DeliveryTemplates {
  name: string;
  id: string;
}

export interface ProjectManagementChecklist {
  name: string;
  sections: {
    [key: string]: {
      name: string;
      checklist: {
        [key: string]: {
          description: string;
          matrix: string;
        };
      };
    };
  };
}

export interface UpdateTemplatePayload  {
  deliveryTemplateName: string;
  sections: any; 
};