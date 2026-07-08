export interface MileStone{
    _id:string,
    prjCode: String,
    milestoneName:String,
    plannedStartDate: Date;
    plannedEndtDate: Date;
    actualStartDate: Date;
    actualEndtDate: Date;
    status:String,
}

export interface MilestoneDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  milestone?: any;
  onSave?: () => Promise<void>; 
  projectCode: string;
  projectName: string;
  updateMileStone: boolean;
}

export interface Project {
  projectCode: string;
  projectName: string;
}