import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MainContent } from "@/components/layout/MainContent";
import { LoginPage } from "@/components/auth/LoginPage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { msalInstance, isTestUser, handleRedirectResponse } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { getCheckAccess } from "./lib/api/app-users";
import { useAppStore } from "@/lib/store";
import { navItems } from "./lib/navigation";
import { UserRole } from "./lib/enum/userEnum";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { setCurrentRoute, setUserContext, currentRoute } = useAppStore();

  useEffect(() => {
    if (
      currentRoute !== "allocation" &&
      currentRoute !== "delivery-management"
    ) {
      sessionStorage.removeItem("projectId");
      sessionStorage.removeItem("employeeId");
      sessionStorage.removeItem("dashboardRoutePrj");
      sessionStorage.removeItem("sprintRoutePrj");
      sessionStorage.removeItem("assignmentId");
      sessionStorage.removeItem("projectName");
    }
    const initializeAuth = async () => {
      try {
        await msalInstance.initialize();
        // Handle redirect response (process login redirect)
        await handleRedirectResponse();

        const userContext = await getCheckAccess();
        setUserContext(userContext);

        if (userContext.role === UserRole.Default) {
          // Allow Default role to access both Personal Skills and Timesheet Management
          const allowedRoutes = ["personalSkill", "timesheet-management"];
          if (!allowedRoutes.includes(currentRoute)) {
            setCurrentRoute("personalSkill");
          }
        }

        // Check authentication after processing redirect
        const isAuth = isTestUser() || msalInstance.getAllAccounts().length > 0;
        setIsAuthenticated(isAuth);
      } catch (error) {
        console.error("Error during authentication initialization:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [currentRoute]);

  if (isLoading) {
    return (
      <ThemeProvider>
        <LoadingSpinner />
      </ThemeProvider>
    );
  }

  if (!isAuthenticated) {
    return (
      <ThemeProvider>
        <LoginPage onLogin={() => setIsAuthenticated(true)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Sidebar navItems={navItems} />
          <MainContent />
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
