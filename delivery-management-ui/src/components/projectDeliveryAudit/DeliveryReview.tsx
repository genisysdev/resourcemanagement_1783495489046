import { useEffect, useState } from "react";
import {
  Select,
  DatePicker,
  Button,
  Card,
  Divider,
  ConfigProvider,
  theme,
} from "antd";
import type { Dayjs } from "dayjs";
import { getProjects, getAppUsersByRole } from "@/lib/api/projects";
import {} from "@/models/delivery-management/delivery-template";
import axiosInstance from "@/lib/axiosInstance";
import { Project } from "@/models/project";
import { AppUser } from "@/models/app-user";
import { DeliveryTemplate } from "@/models/delivery-management/delivery-template";
import { UserRole } from "@/lib/enum/userEnum";
import { sortUsersByName } from "@/lib/constants";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getDeliveryTemplates } from "@/lib/api/delivery-template";
import TemplateManagement from "./TemplateManagement";
import { useTheme } from "../theme/theme-provider";

const { Option } = Select;

export function DeliveryReviewAssignment() {
  const [project, setProject] = useState<string>();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [selectedTemplate, setSelectedTemplate] =
    useState<DeliveryTemplate | null>(null);
  const [manager, setManager] = useState<string>();
  const [reviewDate, setReviewDate] = useState<Dayjs | null>(null);

  const [projectList, setProjectList] = useState<Project[]>([]);
  const [managerList, setManagerList] = useState<AppUser[]>([]);
  const [templateList, setTemplateList] = useState<DeliveryTemplate[]>([]);
  const { theme: appTheme } = useTheme();

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [projects, pmUsers, sdUsers, templates] = await Promise.all([
          getProjects(),
          getAppUsersByRole(UserRole.PM),
          getAppUsersByRole(UserRole.SD),
          getDeliveryTemplates(),
        ]);

        setProjectList(projects);
        setManagerList(sortUsersByName([...pmUsers, ...sdUsers]));
        setTemplateList(templates);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchAllData();
  }, []);

  useEffect(() => {
    const template = templateList.find((tpl) => tpl.id === selectedTemplateId);
    setSelectedTemplate(template || null);
  }, [selectedTemplateId, templateList]);

  const handleAssign = async () => {
    if (!project || !selectedTemplateId || !manager || !reviewDate) {
      toast.warn("Please fill all the fields.");
      return;
    }

    try {
      const payload = {
        projectId: project,
        deliveryTemplateId: selectedTemplateId,
        assignedTo: manager,
        reviewBy: reviewDate.toISOString(),
      };

      await axiosInstance.post("delivery-assignment/create", payload);
      toast.success("🎉 Assignment successfully created!");
    } catch (error) {
      console.error("Error assigning delivery review:", error);
      toast.error("❌ Failed to assign delivery review. Please try again.");
    }
  };

  return (
    <>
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
        <Card
          title="Delivery Review Assignment"
          className="shadow-lg"
          style={{ maxWidth: 1000, margin: "0px auto" }}
        >
          {/* First Row: 3 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Project Dropdown */}
            <div>
              <label className="block font-medium mb-1">Select a Project</label>
              <Select
                placeholder="Select a Project"
                value={project}
                onChange={setProject}
                style={{ width: "100%" }}
                loading={projectList.length === 0}
              >
                {projectList.map((proj) => (
                  <Option key={proj.prjId} value={proj.prjCode}>
                    {proj.prjName}
                  </Option>
                ))}
              </Select>
            </div>

            {/* Template Dropdown */}
            <div>
              <label className="block font-medium mb-1">
                Select Template Type
              </label>
              <Select
                placeholder={
                  templateList.length === 0
                    ? "Loading Templates..."
                    : "Select Template Type"
                }
                value={selectedTemplateId}
                onChange={(value) => setSelectedTemplateId(value)}
                style={{ width: "100%" }}
                loading={templateList.length === 0}
              >
                {templateList.map((tpl) => (
                  <Option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </Option>
                ))}
              </Select>
            </div>

            {/* Manager Dropdown */}
            <div>
              <label className="block font-medium mb-1">
                Select Project Manager
              </label>
              <Select
  showSearch
  placeholder="Select Manager"
  value={manager}
  onChange={setManager}
  style={{ width: "100%" }}
  loading={managerList.length === 0}
  filterOption={(input, option) =>
    option?.props["data-name"]
      ?.toLowerCase()
      .includes(input.toLowerCase())
  }
>
  {managerList
    .filter((mgr) => mgr.name) // ✅ only include those with a name
    .map((mgr) => (
      <Option
        key={mgr.id}
        value={mgr.id}
        data-name={mgr.name}
      >
        {mgr.name}
      </Option>
    ))}
</Select>

            </div>
          </div>

          {/* Second Row: Date spans 2 columns, Button spans 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 items-end">
            {/* Review Date Picker */}
            <div className="md:col-span-1">
              <label className="block font-medium mb-1">Review By Date</label>
              <DatePicker
                style={{ width: "100%" }}
                value={reviewDate}
                onChange={(date) => setReviewDate(date)}
              />
            </div>
            <div className="md:col-span-1"></div>

            {/* Assign Button */}
            <div className="flex justify-end">
              <Button onClick={handleAssign} variant="outlined" color="primary">
                Assign
              </Button>
            </div>
          </div>

          {/* Template Preview */}
          {selectedTemplate && (
            <>
              <Divider orientation="left" style={{ marginTop: 40 }}>
                Template Preview
              </Divider>

              {selectedTemplateId && (
                <TemplateManagement selectedTemplate={selectedTemplateId} />
              )}
            </>
          )}
        </Card>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </ConfigProvider>
    </>
  );
}
