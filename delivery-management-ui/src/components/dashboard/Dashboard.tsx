import {
  Briefcase,
  Users,
  ChartColumn,
  Clock,
  LogOut,
  Plus,
  Minus,
} from "lucide-react";
import { DashboardTile } from "./DashboardTile";
import { ProjectList } from "../projects/ProjectList";
import { EmployeeCount } from "./EmployeeCount";
import { useEffect, useState } from "react";
import { getDashboard } from "@/lib/api/dashboard";
import { getProjects } from "@/lib/api/projects";
import { Dashboard as DashboardData } from "@/models/dashboard";
import { ExitResignedEmployees } from "./ExitResignedEmployees";
import { PeopleUtilization } from "./PeopleUtilization";
import axios from "axios";
import { BlockedEmployees } from "./BlockedEmployees";
// import PowerBIWrapper from "../PowerBiWrapper";

export function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    employees: 0,
    billableUtilization: 0,
    peopleUtilization: 0,
    blockedResources: 0
  });

  const [dashboardTableData, setDashboardTableData] = useState<DashboardData>();
  const [, setLoading] = useState(true);

  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Power BI State

  const [, setEmbedUrl] = useState("");
  const [, setReportId] = useState("");
  const [, setAccessToken] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [dashboardData, projectData] = await Promise.all([
          getDashboard(),
          getProjects(),
        ]);

        let projectCount = 0;
        if (projectData && Array.isArray(projectData)) {
          projectCount = projectData.length;
        }

        if (dashboardData.length > 0) {
          const res = dashboardData.find(
            (data) =>
              data.year === new Date().getFullYear() &&
              data.month === new Date().getMonth() + 1
          );
          if (res) {
            setDashboardTableData(res);
            setStats({
              projects: projectCount,
              employees: res.totalEmployeeCount || 0,
              billableUtilization: res.billableUtilization || 0,
              peopleUtilization: res.peopleUtilization || 0,
              blockedResources: res.blocked || 0
            });
          }
        }

        // Fetch Power BI Embed Config
        const response = await axios.get("/api/powerbi/embed-config");
        setEmbedUrl(response.data.embedUrl);
        setAccessToken(response.data.token);
        setReportId(response.data.reportId);
      } catch (error) {
        console.error("Error fetching dashboard/project or Power BI config:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);



  const tiles = [
    {
      icon: Briefcase,
      title: "Total Projects",
      value: stats.projects,
      iconClassName: "text-blue-100",
      bgClassName: "bg-gradient-to-br from-blue-500 to-blue-600",
      onClick: () => toggleComponent("projects"),
      isClickable: true,
      extraIcon: expandedSection === "projects" ? Minus : Plus,
    },
    {
      icon: Users,
      title: "Total Employees",
      value: stats.employees,
      iconClassName: "text-purple-100",
      bgClassName: "bg-gradient-to-br from-purple-500 to-purple-600",
      onClick: () => toggleComponent("employees"),
      isClickable: true,
      extraIcon: expandedSection === "employees" ? Minus : Plus,
    },
    {
      icon: LogOut,
      title: "Exit/Resigned",
      value: dashboardTableData?.exits || 0,
      iconClassName: "text-red-100",
      bgClassName: "bg-gradient-to-br from-red-500 to-red-600",
      isClickable: true,
      onClick: () => toggleComponent("Exit"),
      extraIcon: expandedSection === "Exit" ? Minus : Plus,
    },
    {
      icon: Clock,
      title: "People Utilization",
      value: stats.peopleUtilization,
      iconClassName: "text-emerald-100",
      bgClassName: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      onClick: () => toggleComponent("utilization"),
      isClickable: true,
      extraIcon: expandedSection === "utilization" ? Minus : Plus,
    },
    {
      icon: ChartColumn,
      title: "Billable Utilization",
      value: stats.billableUtilization,
      iconClassName: "text-sky-100",
      bgClassName: "bg-gradient-to-br from-sky-500 to-sky-600",
      onClick: () => toggleComponent("bench"),
      isClickable: false,
    },
    // {
    //   icon: ChartColumn,
    //   title: "Blocked",
    //   value: stats.blockedResources,
    //   iconClassName: "text-sky-100",
    //   bgClassName: "bg-gradient-to-br from-red-500 to-purple-400",
    //   onClick: () => toggleComponent("blocked"),
    //   isClickable: true,
    //   extraIcon: expandedSection === "blocked" ? Minus : Plus,
    // },
  ];

  const toggleComponent = (component: string) => {
    if (selectedComponent === component) {
      setIsVisible(!isVisible);
    } else {
      setSelectedComponent(component);
      setIsVisible(true);
    }
    setExpandedSection((prev) => (prev === component ? null : component));
  };

  const renderSelectedComponent = () => {
    switch (selectedComponent) {
      case "projects":
        return <div><ProjectList showfields={false} /></div>;
      case "employees":
        return <div><EmployeeCount /></div>;
      case "bench":
        return <div>Bench</div>;
      case "utilization":
        return <div><PeopleUtilization /></div>;
      case "blocked":
        return <div><BlockedEmployees /></div>;
      case "Exit":
        return <div><ExitResignedEmployees /></div>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-2">
      <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {tiles.map((tile, index) => (
              <DashboardTile
                key={index}
                icon={tile.icon}
                title={tile.title}
                value={tile.value}
                iconClassName={tile.iconClassName}
                bgClassName={tile.bgClassName}
                onClick={tile.onClick}
                isClickable={tile.isClickable}
                extraIcon={tile.extraIcon}
              />
            ))}
          </div>
        </div>
      </div>

      {isVisible && renderSelectedComponent()}

      {/* Power BI Report Section */}
      {/* {embedUrl && accessToken && reportId && ( */}

      {/* <div className="mt-10 flex flex-col items-center space-y-1">
         
          <div className="w-full h-[500px]">
         <PowerBIWrapper/>
          </div>
        </div> */}

    </div>
  );
}
