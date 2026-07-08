import { useState, useEffect, useRef } from "react";
import "./ProjectWeeklyUpdates.css";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { getProjects } from "@/lib/api/projects";
import {
  createWeeklyUpdate,
  getTeamData,
  getWeeklyUpdate,
  updateWeeklyUpdate,
} from "@/lib/api/WeeklyUpdates";
import {
  WeeklyUpdates,
  ProjectUpdate,
  WeeklyUpdateFormData,
} from "@/models/WeeklyUpdates";
import { getProjectRole } from "@/lib/utils/projectUtils";
import { Input } from "@/components/ui/input";
import { format, getYear, getMonth } from "date-fns";
import { RiskList } from "../risk/RiskList";
import { DependencyList } from "../dependencies/DependenciesList";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { getRagColor, ragData } from "./GetRag";
import { autoResize } from "@/lib/utils/functions";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ConfigProvider, Tabs, TabsProps, theme } from "antd";
import { useTheme } from "../theme/theme-provider";
import { Textarea } from "../ui/textarea";
import { SprintSummaryList } from "../sprint-summary/SprintSummaryList";
import { CapacityTrackerList } from "../capacityTracker/CapacityTrackerList";
import MilestoneTracker from "../MileStone/MileStoneList";

interface ProjectDropdownItem {
  prjCode: string;
  prjName: string;
  prjStartDt: Date | null;
  prjCloseDt: Date | null;
}

const submitData = async (data: WeeklyUpdates) => {
  try {
    const response = await createWeeklyUpdate(data);
    return response;
  } catch (error) {
    console.error("Error creating weekly update:", error);
    toast.error("Failed to create weekly update.");
  }
};

const updateWeeklyData = async (data: WeeklyUpdates, weekUpdateId: string) => {
  try {
    const response = await updateWeeklyUpdate(data, weekUpdateId);
    toast.success("Updated Successfully!");
    return response;
  } catch (error) {
    console.error(`Error Updating Week Data`, error);
    toast.error("Failed to update week data");
  }
};

export function ProjectWeeklyUpdates() {
  const onChangeTabs = () => { };

  const [formData, setFormData] = useState<WeeklyUpdateFormData>({
    projectName: "",
    prjCode: "",
    prjId: "",
    rag: "On Track",
    overview: "NA",
    currentStatus: "",
    prjWkUpdateId: "",
    keyTarget: "",
    keyAchievements: "",
    issues: "",
    nextMileStone: "",
    startDate: "",
    endDate: "",
    weekStartDate: "",
    weekEndDate: "",
    prjMgrName: "",
    createdAt: "",
    isSubmittedStatusReport: false,
    isTimesheetSubmittedLastWeek: false,
    isTimesheetSubmittedLastMonth: false,
    isInvoiceSubmittedLastMonth: false,
  }); // State to manage form data

  const { theme: appTheme } = useTheme();

  //const for year and months
  const years = Array.from(
    { length: getYear(new Date()) - 1990 + 1 },
    (_, i) => 1990 + i
  );
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // const [projectNames, setProjectNames] = useState<string[]>([]); // State to store project names
  const [projectDropdownItems, setProjectDropdownItems] = useState<
    ProjectDropdownItem[]
  >([]);
  const [teamData, setTeamData] = useState<any[]>([]); // State to store team data
  const [searchTerm, setSearchTerm] = useState(""); // State to manage search term
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [weeklyData, setWeeklyData] = useState<ProjectUpdate[]>([]);
  const [count, setCount] = useState(0);
  const [weekDateStart, setWeekStartDate] = useState("");
  const [weekDateEnd, setWeekEndDate] = useState("");
  const [weekUpdateId, setWeekUpdateId] = useState("");
  const [isDisable, setIsDisable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isPrevDataLoaded, setIsPrevDataLoaded] = useState(false);
  const [isResetVisible, setIsResetVisible] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isDropdownOpen) {
      timeout = setTimeout(() => searchInputRef.current?.focus(), 5);
    }
    return () => clearTimeout(timeout);
  }, [isDropdownOpen, searchTerm]);

  const handleWeekData = async (value: string) => {
    try {
      const loadWeekData = await getWeeklyUpdate(value);
      const sortedData = loadWeekData.sort(
        (a: ProjectUpdate, b: ProjectUpdate) =>
          new Date(b.weekEndDate).getTime() - new Date(a.weekEndDate).getTime()
      );
      setWeeklyData(sortedData);
    } catch (error) {
      console.error("Failed to get weekly data");
      toast.error("failed to get weekly data");
    }
  };

  const fetchTeamData = async (value: string) => {
    try {
      const data: any[] = await getTeamData(value);
      const newData: any[] = data.filter((team) => {
        let teamDate = team.endDate.split("T")[0];
        let currentDate = new Date().toISOString().split("T")[0];
        if (currentDate <= teamDate) {
          return true; // Filter out team members whose end date is before today
        }
        return false; // Filter out team members whose end date is before today
      }); // Filter out team members whose end date is before today
      setTeamData(newData); // Wrap single object in an array
    } catch (error) {
      console.error("Error fetching team data:", error);
    }
  };

  const handleInputChange = (
    field: keyof typeof formData,
    value: string | string[] | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProjectChange = (field: keyof typeof formData, value: string) => {
    setIsLoading(true);
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      overview: "NA",
      currentStatus: "",
      keyTarget: "",
      keyAchievements: "",
      issues: "",
      nextMileStone: "",
      isSubmittedStatusReport: false,
      isTimesheetSubmittedLastWeek: false,
      isTimesheetSubmittedLastMonth: false,
      isInvoiceSubmittedLastMonth: false,
    })); // Reset risks and dependencies when project changes
    localStorage.setItem("featureDisable", "false");
    setCount(0);
    const fetchProjects = async () => {
      try {
        const projects = await getProjects();
        const Data: any[] = projects.filter(
          (project: { prjName: string }) => project.prjName === value
        ); // Assuming each project has a 'name' field
        let newStartDate = format(new Date(Data[0].prjStartDt), "MMM d, yyyy"); // Assuming the start date is in the first project object
        let newEndDate = Data[0].prjCloseDt
          ? format(new Date(Data[0].prjCloseDt), "MMM d, yyyy")
          : "No end date available"; // Assuming the end date is in the first project object
        let newProjectCode = Data[0].prjCode; // Assuming the project code is in the first project object
        let newProjectId = Data[0].prjId; // Assuming the project code is in the first project object
        await fetchTeamData(newProjectCode); // Fetch team data for the selected project
        await handleWeekData(newProjectCode);

        if (newStartDate) {
          newStartDate = newStartDate.split("T")[0]; // Format the date to YYYY-MM-DD
        } else {
          newStartDate = "No Start Date Available"; // Default value if no start date is found
        }
        if (newEndDate) {
          newEndDate = newEndDate.split("T")[0]; // Format the date to YYYY-MM-DD
        } else {
          newEndDate = "No End Date Available"; // Default value if no end date is found
        }
        setFormData((prev) => ({
          ...prev,
          startDate: newStartDate.split("T")[0],
          endDate: newEndDate.split("T")[0],
          prjCode: newProjectCode,
          prjId: newProjectId,
        }));
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  };

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      try {
        const projects = await getProjects();
        // setProjectNames(projects.map((project: { prjName: string }) => project.prjName)); // Assuming each project has a 'name' field
        setProjectDropdownItems(
          projects
            .filter(
              (project: { prjCode: string; prjName: string }) =>
                project.prjCode && project.prjName
            )
            .map((project) => ({
              prjName: project.prjName,
              prjCode: project.prjCode,
              prjStartDt: project.prjStartDt,
              prjCloseDt: project.prjCloseDt,
            }))
        );
      } catch (error) {
        console.error("Error fetching projects:", error);
        toast.error("Failed to fetch project names.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();

    let project = sessionStorage.getItem("dashboardRoutePrj");

    if (project) {
      handleProjectChange("projectName", project);
    }
  }, []);

  useEffect(() => {
    const shouldLoadPrevWeek = sessionStorage.getItem("loadPrevWeekOnStart");

    if (shouldLoadPrevWeek === "true" && weeklyData.length > 0) {
      const data = weeklyData[0]; // First = most recent = previous week
      setWeekUpdateId(data.prjWkUpdateId);
      fillFormWithPreviousData(data);
      setWeekStartDate(data.weekStartDate);
      setWeekEndDate(data.weekEndDate);
      setCount(1);
      setIsDisable(true);
      setIsResetVisible(true);
      localStorage.setItem("featureDisable", "true");

      sessionStorage.removeItem("loadPrevWeekOnStart"); // Reset the flag
    }
  }, [weeklyData]);

  const handleSubmit = async () => {
    if (
      !formData.prjCode ||
      !formData.rag ||
      !formData.overview ||
      !formData.currentStatus ||
      !formData.keyTarget ||
      !formData.keyAchievements ||
      !formData.issues ||
      !formData.nextMileStone ||
      !formData.weekStartDate ||
      !formData.weekEndDate
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      const payload = {
        prjCode: formData.prjCode,
        rag: ragData(formData.rag),
        overview: formData.overview,
        currentStatus: formData.currentStatus.trim(),
        keyTarget: formData.keyTarget.trim(),
        keyAcheivements: formData.keyAchievements.trim(),
        issues: formData.issues.trim(),
        prjWkUpdateId: formData.prjWkUpdateId,
        nextMileStone: formData.nextMileStone.trim(),
        weekStartDate: formData.weekStartDate,
        weekEndDate: formData.weekEndDate,
        isSubmittedStatusReport: formData.isSubmittedStatusReport,
        isTimesheetSubmittedLastWeek: formData.isTimesheetSubmittedLastWeek,
        isTimesheetSubmittedLastMonth: formData.isTimesheetSubmittedLastMonth,
        isInvoiceSubmittedLastMonth: formData.isInvoiceSubmittedLastMonth,
      };
      await submitData(payload);
      await handleWeekData(formData.prjCode);

      setFormData((prev) => ({
        ...prev,
        overview: "NA",
        currentStatus: "",
        keyTarget: "",
        keyAchievements: "",
        issues: "",
        nextMileStone: "",
        weekStartDate: "",
        weekEndDate: "",
        prjWkUpdateId: "",
        isSubmittedStatusReport: false,
        isTimesheetSubmittedLastWeek: false,
        isTimesheetSubmittedLastMonth: false,
        isInvoiceSubmittedLastMonth: false,
      }));

      setWeekStartDate("");
      setWeekEndDate("");
      setWeekUpdateId("");
      setCount(0);

      localStorage.setItem("featureDisable", "false");
      toast.success("Weekly update created successfully!");
      setIsPrevDataLoaded(false);
      setIsResetVisible(false);
    } catch (error) {
      toast.error("Failed to submit form.");
    }
  };
  const handleEditSubmit = async () => {
    if (
      !formData.prjCode ||
      !formData.rag ||
      !formData.overview ||
      !formData.currentStatus ||
      !formData.keyTarget ||
      !formData.keyAchievements ||
      !formData.issues ||
      !formData.nextMileStone ||
      !formData.weekStartDate ||
      !formData.weekEndDate
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const payload = {
        prjCode: formData.prjCode,
        rag: ragData(formData.rag),
        overview: formData.overview,
        currentStatus: formData.currentStatus,
        keyTarget: formData.keyTarget,
        keyAcheivements: formData.keyAchievements,
        issues: formData.issues,
        prjWkUpdateId: formData.prjWkUpdateId,
        nextMileStone: formData.nextMileStone,
        weekStartDate: formData.weekStartDate,
        weekEndDate: formData.weekEndDate,
        isSubmittedStatusReport: formData.isSubmittedStatusReport,
        isTimesheetSubmittedLastWeek: formData.isTimesheetSubmittedLastWeek,
        isTimesheetSubmittedLastMonth: formData.isTimesheetSubmittedLastMonth,
        isInvoiceSubmittedLastMonth: formData.isInvoiceSubmittedLastMonth,
      };
      await updateWeeklyData(payload, weekUpdateId);
      handleWeekData(formData.prjCode);
      setIsEditing(false);
      setIsDisable(true);
    } catch (error) {
      setIsDisable(true);
      toast.error("Failed to submit form.");
    }
  };

  const fillFormWithPreviousData = (data: ProjectUpdate) => {
    setFormData((prev) => ({
      ...prev,
      prjCode: data.prjCode,
      rag:
        data.rag === 1 ? "On Track" : data.rag === 2 ? "At Risk" : "Off Track",
      overview: data.overview,
      currentStatus: data.currentStatus,
      keyAchievements: data.keyAcheivements,
      issues: data.issues,
      keyTarget: data.keyTarget,
      nextMileStone: data.nextMileStone,
      weekStartDate: data.weekStartDate.split("T")[0],
      weekEndDate: data.weekEndDate.split("T")[0],
      prjMgrName: data.prjMgrName,
      prjWkUpdateId: data.prjWkUpdateId,
      createdAt: data.createdAt,
      isSubmittedStatusReport: data.isSubmittedStatusReport,
      isTimesheetSubmittedLastWeek: data.isTimesheetSubmittedLastWeek,
      isTimesheetSubmittedLastMonth: data.isTimesheetSubmittedLastMonth,
      isInvoiceSubmittedLastMonth: data.isInvoiceSubmittedLastMonth,
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  const items: TabsProps["items"] = formData.projectName
    ? [
      {
        key: "1",
        label: "Weekly Status",
        children: formData.projectName && (
          <>
            {isDisable && (
              <div className=" absolute gap-2 my-2">
                <small className="border rounded px-1 shadow bg-white bg-background text-foreground dark:bg-muted/20 dark:text-foreground">
                  UpdatedBy : {formData.prjMgrName}
                </small>
                <small className="border rounded px-1 shadow bg-white bg-background text-foreground dark:bg-muted/20 dark:text-foreground">
                  UpdatedAt :{" "}
                  {format(new Date(formData.createdAt), "MMM d, yyyy")}
                </small>
              </div>
            )}

            <div>
              {formData.prjCode && weeklyData.length > 0 ? (
                <div className="float-right items-center gap-5 flex">
                  {count > 0 && !isEditing && (
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setIsDisable(false);
                        localStorage.setItem("featureDisable", "false");
                      }}
                      className="flex items-center gap-1 text-sm text-blue-600 hover:underline focus:outline-none transition"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M11 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                        />
                      </svg>
                      Edit
                    </button>
                  )}
                  {(count > 0 || isResetVisible) && (
                    <button
                      onClick={() => {
                        setIsResetVisible(false);
                        setIsPrevDataLoaded(false);
                        setIsEditing(false);
                        setIsDisable(false);
                        setWeekUpdateId("");
                        localStorage.setItem("featureDisable", "false");
                        setCount(0);
                        setWeekEndDate("");
                        setWeekStartDate("");
                        setFormData((prev) => ({
                          ...prev,
                          rag: "On Track",
                          overview: "",
                          currentStatus: "",
                          keyTarget: "",
                          keyAchievements: "",
                          issues: "",
                          nextMileStone: "",
                          weekStartDate: "",
                          weekEndDate: "",
                        }));
                      }}
                      className="outline-none flex items-center gap-1 text-sm text-blue-600 hover:underline focus:outline-none transition"
                    >
                      <svg
                        className="w-4 h-4 outline-none"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 4v5h.582M20 20v-5h-.581M4.582 9A8.001 8.001 0 0112 4a8 8 0 017.418 5M19.418 15A8.001 8.001 0 0112 20a8 8 0 01-7.418-5"
                        />
                      </svg>
                      Reset
                    </button>
                  )}
                  <div className="flex items-center gap-1 ">
                    <button
                      disabled={count >= weeklyData.length}
                      onClick={() => {
                        setIsResetVisible(true);
                        if (count < weeklyData.length) {
                          setIsEditing(false);
                          const data = weeklyData[count];
                          setWeekUpdateId(data.prjWkUpdateId);
                          fillFormWithPreviousData(data);
                          setWeekStartDate(data.weekStartDate);
                          setWeekEndDate(data.weekEndDate);
                          setCount(count + 1); // Go to next older entry on next click
                          setIsDisable(true);
                          localStorage.setItem("featureDisable", "true");
                        } else {
                          alert("No more previous week updates available.");
                        }
                      }}
                      className={`text-sm ${count >= weeklyData.length
                        ? "text-gray-400 bg-white p-2 border rounded"
                        : "text-blue-600 bg-white border rounded shadow p-2"
                        } focus:outline-none bg-background dark:bg-muted/20 dark:text-foreground whitespace-nowrap`}
                    >
                      &lt;&lt; Prev Week
                    </button>
                    {weekDateEnd && (
                      <p
                        className="text-sm w-auto bg-white border rounded p-2 shadow text-center bg-background text-foreground dark:bg-muted/20 dark:text-foreground"
                        style={{
                          overflow: "hidden",
                          whiteSpace: "nowrap",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {format(new Date(weekDateStart), "MMM d, yyyy")}
                        &nbsp; to &nbsp;
                        {format(new Date(weekDateEnd), "MMM d, yyyy")}
                      </p>
                    )}
                    <button
                      style={{ width: "2.8cm" }}
                      disabled={count <= 0}
                      onClick={() => {
                        setIsResetVisible(false);
                        setIsPrevDataLoaded(false);
                        const newCount = count - 1;
                        const data = weeklyData;
                        if (newCount > 0) {
                          const selectedWeek = data[newCount - 1];
                          fillFormWithPreviousData(selectedWeek);
                          setWeekUpdateId(selectedWeek.prjWkUpdateId);
                          setWeekStartDate(selectedWeek.weekStartDate);
                          setWeekEndDate(selectedWeek.weekEndDate);
                          setCount(newCount);
                          setIsDisable(true);
                          localStorage.setItem("featureDisable", "true");
                        } else {
                          setFormData((prev) => ({
                            ...prev,
                            overview: "NA",
                            currentStatus: "",
                            keyTarget: "",
                            keyAchievements: "",
                            issues: "",
                            nextMileStone: "",
                            weekStartDate: "",
                            weekEndDate: "",
                            prjWkUpdateId: "",
                            isSubmittedStatusReport: false,
                            isTimesheetSubmittedLastWeek: false,
                            isTimesheetSubmittedLastMonth: false,
                            isInvoiceSubmittedLastMonth: false,
                          }));
                          setCount(0);
                          setWeekStartDate("");
                          setWeekEndDate("");
                          setWeekUpdateId("");
                          setIsDisable(false);
                          setIsEditing(false);
                          localStorage.setItem("featureDisable", "false");
                        }
                      }}
                      className={`text-sm ${count <= 0
                        ? "text-gray-400 bg-white p-2 border rounded"
                        : "text-blue-600 bg-white border rounded shadow p-2"
                        } focus:outline-none bg-background dark:bg-muted/20 dark:text-foreground whitespace-nowrap`}
                    >
                      {" "}
                      {count === 1 ? (
                        <p>New...</p>
                      ) : (
                        <p>Next Week &gt;&gt;</p>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <></>
              )}
            </div>
            <div className="flex float-right items-center">
              <div>
                {count === 0 &&
                  !isPrevDataLoaded &&
                  formData.projectName !== "" && (
                    <div className="relative flex items-center group text-blue-600 hover:underline cursor-pointer text-sm font-semibold">
                      <button
                        title={
                          weeklyData.length <= 0
                            ? "No previous week data available"
                            : "Fill form with previous week data"
                        }
                        onClick={() => {
                          setIsResetVisible(true);
                          if (weeklyData.length > 0) {
                            const latestData = weeklyData[0];
                            setFormData((prev) => ({
                              ...prev,
                              rag:
                                latestData.rag === 1
                                  ? "On Track"
                                  : latestData.rag === 2
                                    ? "At Risk"
                                    : "Off Track",
                              overview: latestData.overview || "",
                              currentStatus: latestData.currentStatus || "",
                              keyTarget: latestData.keyTarget || "",
                              keyAchievements:
                                latestData.keyAcheivements || "",
                              issues: latestData.issues || "",
                              nextMileStone: latestData.nextMileStone || "",
                              isSubmittedStatusReport:
                                latestData.isSubmittedStatusReport || false,
                              isTimesheetSubmittedLastWeek:
                                latestData.isTimesheetSubmittedLastWeek ||
                                false,
                              isTimesheetSubmittedLastMonth:
                                latestData.isTimesheetSubmittedLastMonth ||
                                false,
                              isInvoiceSubmittedLastMonth:
                                latestData.isInvoiceSubmittedLastMonth ||
                                false,
                            }));
                            setIsPrevDataLoaded(true);
                          } else {
                            toast.warning(
                              "No previous week data available to fill the form."
                            );
                          }
                        }}
                        className={`${weeklyData.length <= 0
                          ? "disabled:*:only:read-only"
                          : ""
                          } flex items-center gap-1 p-2 text-blue-600 hover:underline`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-4 h-4"
                          viewBox="0 0 448 512"
                          fill="currentColor"
                        >
                          <path d="M208 0L332.1 0c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9L448 336c0 26.5-21.5 48-48 48l-192 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48zM48 128l80 0 0 64-64 0 0 256 192 0 0-32 64 0 0 48c0 26.5-21.5 48-48 48L48 512c-26.5 0-48-21.5-48-48L0 176c0-26.5 21.5-48 48-48z" />
                        </svg>
                        Copy Prev Week
                      </button>
                    </div>
                  )}
              </div>
            </div>

            <Table className="table-fixed mt-4">
              <TableBody>
                <TableRow>
                  <TableCell className="border p-2 w-[26%]">
                    <Label>Status</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2 w-3/4">
                    <div className="flex items-center gap-4">
                      <Select
                        value={formData.rag}
                        onValueChange={(v) => handleInputChange("rag", v)}
                        disabled={isDisable}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="On Track">On Track</SelectItem>
                          <SelectItem value="At Risk">At Risk</SelectItem>
                          <SelectItem value="Off Track">Off Track</SelectItem>
                        </SelectContent>
                      </Select>
                      <div
                        className={`inline-block px-3 py-1 rounded-full ${getRagColor(
                          formData.rag
                        )} font-semibold text-white text-sm`}
                      >
                        {formData.rag}
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
                {!isDisable && (
                  <TableRow>
                    {/* left-hand label cell */}
                    <TableCell className="border p-2 w-[26%]">
                      <Label>Period Start Date</Label>
                      <span className="text-red-500 ml-1">*</span>
                    </TableCell>
                    {/* right-hand cell holds both pickers side-by-side */}
                    <TableCell className="border p-2 w-3/4">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                        className="gap-x-12 sm:gap-x-14 lg:gap-x-14 w-full"
                      >
                        {/* Start date picker */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                          className="relative basis-full sm:basis-2/5 lg:basis-1/3 min-w-0 max-w-[16rem] lg:max-w-[14rem] xl:max-w-[12rem]"
                        >
                          <DatePicker
                            className="w-full mt-1 p-2 border rounded pr-10 bg-background text-foreground dark:bg-muted/20 dark:text-foreground cursor-pointer"
                            selected={
                              formData.weekStartDate
                                ? new Date(formData.weekStartDate)
                                : null
                            }
                            onChange={(date: Date | null) => {
                              if (!date) {
                                setFormData((prev) => ({
                                  ...prev,
                                  weekStartDate: "",
                                  weekEndDate: "",
                                }));
                                return;
                              }
                              const start = new Date(
                                date.getFullYear(),
                                date.getMonth(),
                                date.getDate()
                              );
                              const end = new Date(start);
                              end.setDate(start.getDate() + 4);
                              const fmt = (d: Date) =>
                                `${d.getFullYear()}-${String(
                                  d.getMonth() + 1
                                ).padStart(2, "0")}-${String(
                                  d.getDate()
                                ).padStart(2, "0")}`;
                              setFormData((prev) => ({
                                ...prev,
                                weekStartDate: fmt(start),
                                weekEndDate: fmt(end),
                              }));
                            }}
                            filterDate={(d) => d.getDay() === 1}
                            dateFormat="dd/MM/yyyy"
                            maxDate={new Date()}
                            minDate={new Date(1990, 0, 1)}
                            placeholderText="Period start date"
                            dayClassName={(d) =>
                              weeklyData.some(
                                (item) =>
                                  new Date(
                                    item.weekStartDate
                                  ).toDateString() === d.toDateString()
                              )
                                ? "bg-blue-100 text-blue-800"
                                : ""
                            }
                            renderCustomHeader={({
                              date,
                              changeYear,
                              changeMonth,
                              decreaseMonth,
                              increaseMonth,
                              prevMonthButtonDisabled,
                              nextMonthButtonDisabled,
                            }) => (
                              <div className="flex justify-between items-center px-2 py-1 bg-gray-100 rounded-md">
                                <button
                                  onClick={decreaseMonth}
                                  disabled={prevMonthButtonDisabled}
                                  className="text-lg font-bold px-2 hover:text-blue-600 disabled:text-gray-400"
                                >
                                  {"<"}
                                </button>

                                <div className="flex items-center gap-3">
                                  <select
                                    value={getMonth(date)}
                                    onChange={({ target: { value } }) =>
                                      changeMonth(Number(value))
                                    }
                                    className="px-3 py-1 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white font-bold"
                                  >
                                    {months.map((month, index) => (
                                      <option key={month} value={index}>
                                        {month}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={getYear(date)}
                                    onChange={({ target: { value } }) =>
                                      changeYear(Number(value))
                                    }
                                    className="px-3 py-1 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white font-bold"
                                  >
                                    {years.map((option) => (
                                      <option key={option} value={option}>
                                        {option}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <button
                                  onClick={increaseMonth}
                                  disabled={nextMonthButtonDisabled}
                                  className="text-lg font-bold px-2 hover:text-blue-600 disabled:text-gray-400"
                                >
                                  {">"}
                                </button>
                              </div>
                            )}
                            showMonthDropdown={false}
                            showYearDropdown={false}
                            popperPlacement="bottom-start"
                            popperClassName="z-[999]"
                            popperProps={{
                              strategy: "fixed",
                            }}
                          />

                          {/* Calendar Icon */}
                          <span className="pointer-events-none absolute right-2 sm:right-3 top-1/2 -translate-y-1/2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-4 h-4 text-gray-500"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10m-10 4h6M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                          className="flex items-center gap-2 basis-full sm:basis-3/5 lg:basis-2/3 min-w-0 pl-3 sm:pl-5 lg:pl-6 xl:pl-8"
                        >
                          <Label className="whitespace-nowrap flex-shrink-0 ml-4 sm:ml-6 lg:ml-8">
                            Period End Date{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <div className="relative flex-1 min-w-0 max-w-[16rem] lg:max-w-[14rem] xl:max-w-[12rem]">
                            <DatePicker
                              wrapperClassName="w-full"
                              selected={
                                formData.weekEndDate
                                  ? new Date(formData.weekEndDate)
                                  : null
                              }
                              onChange={() => { }}
                              dateFormat="dd/MM/yyyy"
                              disabled
                              placeholderText="Period end date"
                              className="w-full p-2 pr-10 border rounded bg-background text-foreground dark:bg-muted/20 dark:text-foreground"
                            />
                            {/* Calendar Icon inside input */}
                            <span className="pointer-events-none absolute right-2 sm:right-3 top-1/2 -translate-y-1/2">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4 text-gray-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10m-10 4h6M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                            </span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                <TableRow>
                  <TableCell className="border p-2 w-[26%]">
                    <Label>Current Status</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2 w-3/4">
                    <Textarea
                      ref={(el) => autoResize(el)}
                      onInput={(e) =>
                        autoResize(e.target as HTMLTextAreaElement)
                      }
                      value={formData.currentStatus}
                      onChange={(e) =>
                        handleInputChange("currentStatus", e.target.value)
                      }
                      placeholder="Enter current status"
                      className="w-full p-1 border rounded resize-none overflow-hidden"
                      disabled={isDisable}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2 w-[26%]">
                    <Label>Key Targets Next Period</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2 w-3/4">
                    <Textarea
                      ref={(el) => autoResize(el)}
                      onInput={(e) =>
                        autoResize(e.target as HTMLTextAreaElement)
                      }
                      value={formData.keyTarget}
                      onChange={(e) =>
                        handleInputChange("keyTarget", e.target.value)
                      }
                      placeholder="Enter key targets"
                      className="w-full p-1 border rounded resize-none overflow-hidden"
                      disabled={isDisable}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2 w-[26%]">
                    <Label>Key Achievements</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2 w-3/4">
                    <Textarea
                      ref={(el) => autoResize(el)}
                      onInput={(e) =>
                        autoResize(e.target as HTMLTextAreaElement)
                      }
                      value={formData.keyAchievements}
                      onChange={(e) =>
                        handleInputChange("keyAchievements", e.target.value)
                      }
                      placeholder="Enter key achievements"
                      className="w-full p-1 border rounded resize-none overflow-hidden"
                      disabled={isDisable}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2">
                    <Label>Issues</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2">
                    <Textarea
                      ref={(el) => autoResize(el)}
                      onInput={(e) =>
                        autoResize(e.target as HTMLTextAreaElement)
                      }
                      value={formData.issues}
                      onChange={(e) =>
                        handleInputChange("issues", e.target.value)
                      }
                      placeholder="Enter issues"
                      className="w-full p-1 border rounded resize-none overflow-hidden"
                      disabled={isDisable}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2">
                    <Label>Next Milestone</Label>
                    <span className="text-red-500">*</span>
                  </TableCell>
                  <TableCell className="border p-2">
                    <Textarea
                      onInput={(e) => {
                        const t = e.target as HTMLTextAreaElement;
                        t.style.height = "auto";
                        t.style.height = `${t.scrollHeight}px`;
                      }}
                      value={formData.nextMileStone}
                      onChange={(e) =>
                        handleInputChange("nextMileStone", e.target.value)
                      }
                      placeholder="Enter Next Milestone"
                      className="w-full p-1 border rounded resize-none overflow-hidden"
                      disabled={isDisable}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2">
                    <Label className="leading-tight">
                      <span className="flex items-center gap-0.5">
                        Submitted&nbsp;Status&nbsp;Report&nbsp;to&nbsp;Client
                        <span className="text-red-500">*</span>
                      </span>
                      <span className="block text-sm font-normal text-gray-500">
                        (for&nbsp;Last&nbsp;week)
                      </span>
                    </Label>
                  </TableCell>

                  <TableCell className="border p-2">
                    <div className="flex items-center gap-3">
                      {/* NO label */}
                      <span className="text-sm select-none text-gray-700">
                        No
                      </span>
                      <label className="relative inline-block w-10 align-middle select-none">
                        <input
                          type="checkbox"
                          className="absolute inset-0 h-full w-full opacity-0 cursor-pointer peer"
                          checked={formData.isSubmittedStatusReport}
                          onChange={(e) =>
                            handleInputChange(
                              "isSubmittedStatusReport",
                              e.target.checked
                            )
                          }
                          disabled={isDisable}
                        />
                        <span className="block h-6 rounded-full bg-gray-300 peer-checked:bg-green-500 peer-disabled:bg-gray-200 transition-colors"></span>
                        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform peer-checked:translate-x-4"></span>
                      </label>
                      {/* YES label */}
                      <span className="text-sm select-none text-gray-700">
                        Yes
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell className="border p-2">
                    <Label className="leading-tight">
                      <span className="flex items-center gap-0.5">
                        Timesheet&nbsp;Submitted&nbsp;for&nbsp;Client
                        <span className="text-red-500">*</span>
                      </span>
                      <span className="block text-sm font-normal text-gray-500">
                        (Last&nbsp;Week&nbsp;/&nbsp;Last&nbsp;Month)
                      </span>
                    </Label>
                  </TableCell>
                  <TableCell className="border p-2">
                    <div className="flex items-center gap-12 flex-wrap">
                      {/* ── Last Week ── */}
                      <div className="flex items-center gap-2">
                        <span className="whitespace-nowrap text-sm font-medium">
                          Last&nbsp;Week
                        </span>
                        <span className="text-sm text-gray-700 select-none">
                          No
                        </span>
                        <label className="relative inline-block w-10 select-none">
                          <input
                            type="checkbox"
                            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer peer"
                            checked={formData.isTimesheetSubmittedLastWeek}
                            onChange={(e) =>
                              handleInputChange(
                                "isTimesheetSubmittedLastWeek",
                                e.target.checked
                              )
                            }
                            disabled={isDisable}
                          />
                          <span className="block h-6 rounded-full bg-gray-300 peer-checked:bg-green-500 peer-disabled:bg-gray-200 transition-colors"></span>
                          <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform peer-checked:translate-x-4"></span>
                        </label>

                        <span className="text-sm text-gray-700 select-none">
                          Yes
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="whitespace-nowrap text-sm font-medium">
                          Last&nbsp;Month
                        </span>
                        <span className="text-sm text-gray-700 select-none">
                          No
                        </span>

                        <label className="relative inline-block w-10 select-none">
                          <input
                            type="checkbox"
                            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer peer"
                            checked={formData.isTimesheetSubmittedLastMonth}
                            onChange={(e) =>
                              handleInputChange(
                                "isTimesheetSubmittedLastMonth",
                                e.target.checked
                              )
                            }
                            disabled={isDisable}
                          />
                          <span className="block h-6 rounded-full bg-gray-300 peer-checked:bg-green-500 peer-disabled:bg-gray-200 transition-colors"></span>
                          <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform peer-checked:translate-x-4"></span>
                        </label>

                        <span className="text-sm text-gray-700 select-none">
                          Yes
                        </span>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border p-2">
                    <Label className="leading-tight">
                      <span className="flex items-center gap-0.5">
                        Invoice&nbsp;Input&nbsp;has&nbsp;been&nbsp;Submitted&nbsp;to&nbsp;Client
                        <span className="text-red-500">*</span>
                      </span>
                      <span className="block text-sm font-normal text-gray-500">
                        (for&nbsp;Last&nbsp;Month)
                      </span>
                    </Label>
                  </TableCell>
                  <TableCell className="border p-2">
                    <div className="flex items-center gap-3">
                      {/* NO label */}
                      <span className="text-sm select-none text-gray-700">
                        No
                      </span>
                      <label className="relative inline-block w-10 align-middle select-none">
                        <input
                          type="checkbox"
                          className="absolute inset-0 h-full w-full opacity-0 cursor-pointer peer"
                          checked={formData.isInvoiceSubmittedLastMonth}
                          onChange={(e) =>
                            handleInputChange(
                              "isInvoiceSubmittedLastMonth",
                              e.target.checked
                            )
                          }
                          disabled={isDisable}
                        />
                        <span className="block h-6 rounded-full bg-gray-300 peer-checked:bg-green-500 peer-disabled:bg-gray-200 transition-colors"></span>
                        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transform transition-transform peer-checked:translate-x-4"></span>
                      </label>
                      {/* YES label */}
                      <span className="text-sm select-none text-gray-700">
                        Yes
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div>
              {formData.projectName && !isDisable && !isEditing && (
                <Button
                  className="float-right mt-4"
                  onClick={() => {
                    handleSubmit();
                  }}
                >
                  Save Changes
                </Button>
              )}
            </div>
            <div className="float-right">
              {formData.projectName && !isDisable && isEditing && (
                <>
                  <Button
                    className="mt-4"
                    onClick={() => {
                      handleEditSubmit();
                    }}
                  >
                    Update
                  </Button>
                  <Button
                    className="mt-4 ml-4 bg-red-500"
                    onClick={() => {
                      setIsDisable(true);
                      setIsEditing(false);
                    }}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </>
        ),
      },
      {
        key: "2",
        label: "Risks",
        children: formData.projectName ? (
          <TableRow>
            <TableCell className="p-0" colSpan={2}>
              <div className="overflow-auto">
                <RiskList
                  key={`risk-${formData.projectName}-${isDisable}`}
                  projectId={formData.prjId}
                  projectName={formData.projectName}
                  projectCode={formData.prjCode}
                />
              </div>
            </TableCell>
          </TableRow>
        ) : (
          <div className=" text-center">
            <h1 className="font-bold text-sm italic text-gray-500 p-2">
              Please select the project
            </h1>
          </div>
        ),
      },
      {
        key: "3",
        label: "Dependencies",
        children: formData.projectName ? (
          <TableRow>
            <TableCell className="p-0" colSpan={2}>
              <DependencyList
                key={`risk-${formData.projectName}-${isDisable}`}
                projectName={formData.projectName}
                projectCode={formData.prjCode}
              />
            </TableCell>
          </TableRow>
        ) : (
          <div className=" text-center">
            <h1 className="font-bold text-sm italic text-gray-500 p-2">
              Please select the project
            </h1>
          </div>
        ),
      },
      {
        key: "4",
        label: "Team",
        children: (
          <div>
            {formData.projectName && (
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="p-0 w-3/4 border" colSpan={2}>
                      {teamData.length > 0 ? (
                        <table className="w-full border-collapse table-fixed">
                          <colgroup>
                            <col className="w-2/6" />
                            <col className="w-2/6" />
                            <col className="w-1/6" />
                            <col className="w-1/6" />
                          </colgroup>
                          <thead>
                            <tr>
                              <th className="border p-2 text-left">Name</th>
                              <th className="border p-2 text-left">Role</th>
                              <th className="border p-2 text-left">
                                Start Date
                              </th>
                              <th className="border p-2 text-left">
                                End Date
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {teamData.map((team, index) => (
                              <tr key={index}>
                                <td className="border p-1">
                                  {team.displayName}
                                </td>
                                <td className="border p-1">
                                  {getProjectRole(team.prjRole)}
                                </td>
                                <td className="border p-1">
                                  {format(
                                    new Date(team.startDate),
                                    "MMM d, yyyy"
                                  )}
                                </td>
                                <td className="border p-1">
                                  {format(
                                    new Date(team.endDate),
                                    "MMM d, yyyy"
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <>
                          <div className="text-center w-full text-sm italic text-gray-500 p-2">
                            <h1 className="font-bold text-sm italic text-gray-500 p-2">
                              Please select the project
                            </h1>
                          </div>
                          <p className="text-sm text-center italic text-gray-500 p-2">
                            No team members available.
                          </p>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          </div>
        ),
      },
      {
        key: "5",
        label: "Milestones",
        children: (
          <div>
            <MilestoneTracker
              selectedProjectName={formData.projectName}
              selectedProjectCode={formData.prjCode}
            />
          </div>
        ),
      },
      {
        key: "6",
        label: "Sprint Summary",
        children: formData.projectName ? (
          <SprintSummaryList selectedProjectName={formData.projectName} />
        ) : (
          <div className=" text-center">
            <h1 className="font-bold text-sm italic text-gray-500 p-2">
              Please select the project
            </h1>
          </div>
        ),
      },
      {
        key: "7",
        label: "Capacity Tracker",
        children: formData.projectName ? (
          <CapacityTrackerList selectedProjectName={formData.projectName} />
        ) : (
          <div className=" text-center">
            <h1 className="font-bold text-sm italic text-gray-500 p-2">
              Please select the project
            </h1>
          </div>
        ),
      },
    ]
    : [];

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
      <div className="project-weekly-updates-container">
        <ToastContainer />
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold my-2">Project Status Summary</h2>
          </div>
        </div>
        {/* Tabs and form */}
        <div id="tabs">
          <div className="mt-6 flex items-start gap-2 w-full">
            {/* Label */}
            <div className="w-[18%]">
              <label className="font-medium block pt-2">
                Project Name <span className="text-red-500">*</span>
              </label>
            </div>
            {/* Select Input */}
            <div className={formData.projectName ? "w-1/4" : "w-1/3"}>
              <Select
                value={formData.projectName}
                onValueChange={(value) => {
                  handleProjectChange("projectName", value);
                  setIsPrevDataLoaded(false);
                  setIsResetVisible(false);
                }}
                onOpenChange={(open) => setIsDropdownOpen(open)}
                disabled={isDisable || isEditing}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Project" />
                </SelectTrigger>
                <SelectContent
                  //  prevents Radix from auto-focusing items when list changes
                  onCloseAutoFocus={(e) => e.preventDefault()}
                  onEscapeKeyDown={(e) => e.stopPropagation()}
                  onPointerDownOutside={(e) => {
                    // Prevent input from losing focus if clicking inside
                    if (e.target instanceof HTMLElement && e.target.closest("input")) {
                      e.preventDefault();
                    }
                  }}>
                  <div className="p-2">
                    <Input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search Project with Name"
                      className="w-full p-1 border rounded"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div className="max-h-[180px] overflow-y-auto">
                    {projectDropdownItems
                      .filter((project) => {
                        const term = searchTerm.trim().toLowerCase();
                        if (!term) return true;

                        const startDate = project.prjStartDt ? new Date(project.prjStartDt) : null;
                        const closeDate = project.prjCloseDt ? new Date(project.prjCloseDt) : null;
                        const now = new Date();

                        const isActive = (!startDate || startDate <= now) && (!closeDate || closeDate > now);
                        const isInactive = (closeDate && closeDate <= now) || (startDate && startDate > now);

                        const matchesNameOrCode =
                          project.prjName.toLowerCase().includes(term) ||
                          project.prjCode.toLowerCase().includes(term);

                        const matchesStatus =
                          (term === "active" && isActive) ||
                          (term === "inactive" && isInactive);

                        return matchesNameOrCode || matchesStatus;
                      })
                      .sort((a, b) => {
                        const now = new Date();
                        const aStart = a.prjStartDt ? new Date(a.prjStartDt) : null;
                        const bStart = b.prjStartDt ? new Date(b.prjStartDt) : null;
                        const aClose = a.prjCloseDt ? new Date(a.prjCloseDt) : null;
                        const bClose = b.prjCloseDt ? new Date(b.prjCloseDt) : null;

                        const aIsActive =
                          (!aStart || aStart <= now) && (!aClose || aClose > now);
                        const bIsActive =
                          (!bStart || bStart <= now) && (!bClose || bClose > now);

                        if (aIsActive && !bIsActive) return -1;
                        if (!aIsActive && bIsActive) return 1;
                        return 0;
                      })
                      .map((project) => {
                        const startDate = project.prjStartDt ? new Date(project.prjStartDt) : null;
                        const closeDate = project.prjCloseDt ? new Date(project.prjCloseDt) : null;
                        const now = new Date();

                        const isInactive =
                          (closeDate && closeDate <= now) || (startDate && startDate > now);

                        const statusLabel = isInactive ? "Inactive" : "Active";
                        const statusColor = isInactive ? "red" : "green";

                        return (
                          <SelectItem
                            key={project.prjCode}
                            value={project.prjName}
                            tabIndex={-1}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`flex items-center gap-1 border border-${statusColor}-500 text-${statusColor}-500 px-2 py-0.5 rounded text-sm`}
                              >
                                <span>{statusLabel}</span>
                              </div>
                              <span>
                                {project.prjCode}/ {project.prjName}
                              </span>
                            </div>
                          </SelectItem>
                        );
                      })}
                  </div>
                </SelectContent>
              </Select>
            </div>
            {formData.projectName && (
              <div className=" flex my-2 text-sm">
                <div className="flex ">
                  <span className="pl-2 font-semibold">
                    Project Start date:
                  </span>
                  <span className="px-3">{formData.startDate}</span>
                </div>
                <div className="flex">
                  <span className="pl-4 font-semibold">Project End date:</span>
                  <span className="px-3">{formData.endDate}</span>
                </div>
              </div>
            )}
          </div>
          <Tabs defaultActiveKey="1" items={items} onChange={onChangeTabs} />
        </div>
      </div>
    </ConfigProvider>
  );
}
