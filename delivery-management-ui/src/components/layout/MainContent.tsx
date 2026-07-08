import { useEffect, useRef } from 'react';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { EmployeeList } from '@/components/reporters/EmployeeList';
import { ManageAccess } from '@/components/access/ManageAccess';
import { useAppStore } from '@/lib/store';
import { SkillsList } from '../skills/SkillsList';
import { ProjectList } from '@/components/projects/ProjectList';
import { AllocationList } from '@/components/allocation/AllocationList';
// import { RiskList } from '../risk/RiskList';
import { PersonalSkillsList } from '@/components/skills/personalskill/PersonalSkillsList';
import AllocationReport from '../allocationReport/AllocationReport';
// import { DependencyList } from '@/components/dependencies/DependenciesList';
import TrendReports from '@/components/trendReports/TrendReports';
import { ResourceView } from '../resourceView/ResourceView';
import { ProjectWeeklyUpdates } from '../projectWeeklyUpdates/projectWeeklyUpdates';
import { ProjectManagementDashboard } from '../projectWeeklyDashboard/ProjectManagementDashboard';
import DeliveryManagement from '../projectDeliveryAudit/DeliveryManagement';
import TemplateManagement from '../projectDeliveryAudit/TemplateManagement';
import ReviewSummary from '../projectDeliveryAudit/ReviewSummary';
import { DeliveryReviewAssignment } from '../projectDeliveryAudit/DeliveryReview';
// import { Footer } from './Footer';
import PowerBIPage from '../power-bi-report/powerbireport';
import TimeSheetManagement from '../timesheetManagement/TimeSheetManagement';

export function MainContent() {
  const { currentRoute, setCurrentRoute } = useAppStore();
  const isInitialRender = useRef(true);
  const basename = import.meta.env.DM_BASE_PATH || '/';

  // Set route from URL on initial load
  useEffect(() => {
    const path = window.location.pathname.replace(basename, '').replace(/^\/+/, '');
    if (path && path !== currentRoute) {
      setCurrentRoute(path);
    }
    isInitialRender.current = false;
  }, []);

  // Update URL when route changes
  useEffect(() => {
    if (!isInitialRender.current && currentRoute && window.location.pathname !== `${basename}${currentRoute}`) {
      history.pushState({ route: currentRoute }, `You are on ${currentRoute}`, `${basename}${currentRoute}`);
    }
  }, [currentRoute, basename]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(basename, '').replace(/^\/+/, '');
      if (path && path !== currentRoute) {
        setCurrentRoute(path);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentRoute, setCurrentRoute, basename]);
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (currentRoute === 'dashboard') {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentRoute]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentRoute]);

  return (
    <div className="flex-1 overflow-y-auto relative">
       <main className='px-6 mb-4' style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>


      {currentRoute === 'dashboard' && <Dashboard />}
      {currentRoute === 'allocation' && <EmployeeList />}
      {currentRoute === 'employeesearch' && <EmployeeList />}
      {currentRoute === 'access' && <ManageAccess />}
      {currentRoute === 'skills' && <SkillsList />}
      {currentRoute === 'projects' && <ProjectList />}
      {currentRoute === 'allocationList' && <AllocationList />}
      {currentRoute === 'personalSkill' && <PersonalSkillsList />}
      {currentRoute === 'allocationGanttChart' && <AllocationReport />}
      {currentRoute === 'reports' && <TrendReports />}
      {currentRoute === 'resourceView' && <ResourceView />}
      {currentRoute === 'projectWeeklyUpdates' && <ProjectWeeklyUpdates />}
      {currentRoute === 'project-dashboard' && <ProjectManagementDashboard />}
      {currentRoute === 'delivery-management' && <DeliveryManagement />}
      {currentRoute === 'template-management' && <TemplateManagement />}
      {currentRoute === 'review-summary' && <ReviewSummary />}
      {currentRoute === 'delivery-assignment' && <DeliveryReviewAssignment />}
      {currentRoute === 'powerBiReport' && <PowerBIPage />}
      {currentRoute === 'timesheet-management' && <TimeSheetManagement/>}
    </main>
    
    {/* <Footer/> */}
    </div>
  );
}