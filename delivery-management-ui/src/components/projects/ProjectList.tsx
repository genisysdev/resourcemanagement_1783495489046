import { useState, useEffect } from "react";
import { Project, ProjectFormData } from "@/models/project";
import {
  getProjects,
  saveProject,
  updateProject,
  deleteProject,
} from "@/lib/api/projects";
import { ProjectDialog } from "./ProjectDialog";
import { toast, ToastContainer } from "react-toastify";
import { Input, ConfigProvider, theme, Switch } from "antd";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { useAppStore } from "@/lib/store";
import { ProjectTable } from "./ProjectTable";

export const ProjectList = ({
  showfields = true,
}: {
  showfields?: boolean;
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchedText, setSearchedText] = useState("");
  const [activeProject, setActiveProject] = useState<boolean>(true); // start with false

  const { theme: appTheme } = useTheme();
  const { setCurrentRoute } = useAppStore();
  //// main scroll bar //
  useEffect(() => {
    const isDark = appTheme === "dark";
    const styleContent = `
    html::-webkit-scrollbar {
      width: 12px;
    }
    html::-webkit-scrollbar-track {
      background: ${isDark ? '#1a1a1a' : '#f1f1f1'};
    }
    html::-webkit-scrollbar-thumb {
      background: ${isDark ? '#4a4a4a' : '#c1c1c1'};
      border-radius: 6px;
    }
    html::-webkit-scrollbar-thumb:hover {
      background: ${isDark ? '#5a5a5a' : '#a8a8a8'};
    }
    html {
      scrollbar-width: thin;
      scrollbar-color: ${isDark ? '#4a4a4a #1a1a1a' : '#c1c1c1 #f1f1f1'};
    }
  `;
    const style = document.createElement('style');
    style.id = 'page-scrollbar-styles';
    style.textContent = styleContent;

    document.getElementById('page-scrollbar-styles')?.remove();
    document.head.appendChild(style);
    return () => style.remove();
  }, [appTheme]);


  const handleProjectClick = (prjCode: any) => {
    if (prjCode?.length > 0) {
      setCurrentRoute("allocation");
      sessionStorage.setItem("projectId", prjCode)
    }
  };

  const handleSave = async (data: ProjectFormData) => {
    try {
      const savedProject = await saveProject(data);
      setProjects([...projects, savedProject]);
      toast.success("Project saved successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to save project", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleUpdate = async (prjCode: string, data: ProjectFormData) => {
    try {
      const updatedData = {
        prjCode: data.prjCode,
        prjName: data.prjName,
        prjStartDt: data.prjStartDt,
        prjCloseDt: data.prjCloseDt,
        prjType: data.prjType,
        prjMgr: data.prjMgr,
        accManager: data.accManager,
        custName: data.custName,
        prjBillModel: data.prjBillModel,
        cntctPrsn: data.cntctPrsn,
        prjMgrId: data.prjMgrId,
      };

      const updatedProject = await updateProject(prjCode, updatedData);

      setProjects(
        projects.map((project) =>
          project.prjId === prjCode ? updatedProject : project
        )
      );
      toast.success("Project updated successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to update project", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this Project?")) {
      try {
        await deleteProject(id);

        setProjects((prevProjects) =>
          prevProjects.filter((project) => project.prjId !== id)
        );

        toast.success("Project removed from list!", {
          style: { fontSize: "12px" },
        });

      } catch (error: unknown) {
        if (error instanceof Error && error.message.includes('404')) {
          setProjects((prevProjects) =>
            prevProjects.filter((project) => project.prjId !== id)
          );
          toast.success("Project Deleted Successfully!", {
            style: { fontSize: "12px" },
          });
        } else {
          toast.error("Failed to Delete Project.", {
            style: { fontSize: "12px" },
          });
        }
      }
    }
  };

  useEffect(() => {
    loadProjects();
  }, [activeProject]);

  const loadProjects = async () => {
    try {
      const data = await getProjects();
      const currentDate = new Date();
      const filteredData = activeProject === true
        ? data.filter((project: any) => new Date(project.prjCloseDt) > currentDate)
        : data;

        setProjects(filteredData);
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemeProvider>
        <LoadingSpinner />
      </ThemeProvider>
    );
  }
  const onChangeSwitch = (checked: boolean) => {
    setActiveProject(checked);

  };


  return (
    <ConfigProvider
      theme={{
        algorithm:
          appTheme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
        components: {
          Table: {
            headerBg: "transparent",
            headerColor: "inherit",
            rowHoverBg: "rgba(0, 0, 0, 0.04)",
            headerSplitColor: "transparent",
            borderColor: "hsl(var(--border))",
          },
        },
      }}
    >
      <div className="space-y-1">
        <ToastContainer />
        <div className="flex justify-between items-center">
          <div className="flex gap-8">
            <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
            <div className="flex items-center bg-white rounded-full px-3 mt-2 py-1 shadow-sm gap-2 focus:outline-none bg-background dark:bg-muted/20 dark:text-foreground whitespace-nowrap dark:border">
              <h6 className="text-sm font-medium">All</h6>
              <Switch style={{ width: 50 }} className="" checked={activeProject === true} // ON when state is `false`
                onChange={onChangeSwitch} />
              <h6 className="text-sm font-medium">Active</h6>
            </div>
            <h3 className="text-xl font-semibold mt-2">
              {activeProject === true ? 'Active' : 'All'} projects : {projects.length}
            </h3>
          </div>

          <div className="flex items-center">
            <Input.Search
              className="p-4"
              placeholder="Search Project"
              onSearch={(value) => setSearchedText(value)}
              onChange={(e) => setSearchedText(e.target.value)}
            />
            {showfields && <ProjectDialog onSave={handleSave} />}
          </div>
        </div>

        <ProjectTable
          projects={projects}
          loading={loading}
          searchedText={searchedText}
          showfields={showfields}
          onProjectClick={handleProjectClick}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </div>
    </ConfigProvider>
  );
};