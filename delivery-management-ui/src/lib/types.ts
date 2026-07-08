import { LucideIcon } from 'lucide-react';

export type Route =
  | 'dashboard'
  | 'allocation'
  | 'projects'
  | 'allocationList'
  | 'employeesearch'
  | 'skills'
  | 'reports'
  // | 'risk'
  | 'personalSkill'
  // | 'dependencies'
  | 'sprint-summary'
  | 'capacityTracker'
  | 'access'
  | 'allocationGanttChart'
  | 'resourceManagement'
  | 'ProjectManagement'
  | 'resourceView'
  | 'powerBiReport'
  | 'reportmenu'
  | 'project-dashboard'
  | 'projectWeeklyUpdates'
  | 'delivery-management'
  | 'deliveryManagement'
  | 'template-management'
  | 'review-summary'
  | 'delivery-assignment'
  | 'timesheet-management';

export interface NavItem {
  title: string;
  icon: LucideIcon;
  route: Route;
  iconClassName: string;
  children?: NavItem[];
  hasAccess?: (scopes: any) => boolean;
} 