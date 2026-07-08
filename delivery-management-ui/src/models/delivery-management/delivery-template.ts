    export interface ChecklistItem {
  description: string;
  matrix: string;
}

export interface Section {
  name: string;
  checklist: {
    [key: string]: ChecklistItem;
  };
}

export interface DeliveryTemplate {
  id: string;
  name: string;
  sections?: {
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
