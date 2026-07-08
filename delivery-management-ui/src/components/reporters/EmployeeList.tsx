import { useState, useEffect, useMemo } from "react";
import { toast, ToastContainer } from "react-toastify";
import { Input, Table, Button, ConfigProvider, theme, Tooltip, Switch } from "antd";
import { Employee, EmployeeFormData, EmployeePercentAge } from "@/models/employee/employee";
import { EmployeeDialog } from "./EmployeeDialog";
import { Edit, RefreshCw, Trash2 } from "lucide-react";
import { getPracticeName } from "@/lib/utils/practiceUtils";
import { getEmployees, updateEmployee, deleteEmployee } from "@/lib/api/employees";
import { Practice } from "@/models/employee/practice";
import { ProjectBillableCategory } from "@/lib/enum/projectEnum";
import { getProjectBillableCategory } from "@/lib/utils/projectUtils";
import { format } from "date-fns";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";
import { LoadingSpinner } from "../common/LoadingSpinner";
import EmployeeAllocationDialog from "@/components/reporters/EmployeeAllocationDetails";
import { useAppStore } from "@/lib/store";
import { UserRole } from "@/lib/enum/userEnum";
import { PROJECT_STATUS } from "@/lib/enum/projectEnum";
import { getProjectStatus } from "@/lib/utils/projectUtils";
import { AllocationDialog } from "@/components/allocation/AllocationDialog";
import { Allocation, AllocationFormData } from "@/models/allocation";
import { getAllocation } from "@/lib/api/projectAllocation";
import { saveAllocation, deleteAllocation, updateProjectAllocation } from "@/lib/api/projectAllocation";
import { EMPLOYEE_TYPE } from "@/lib/enum/employmentTypeEnum";
import { getEmployeeType } from "@/lib/utils/employmentTypeUtils";
import { FilterDropdownProps } from "antd/es/table/interface";

const zoomDropdownStyles = `
  .zoom-dropdown {
    animation: zoomIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    transform-origin: top center;
    overflow-x: hidden;
    box-sizing: border-box;
  }

  @keyframes zoomIn {
    0% {
      opacity: 0;
      transform: scale(0.8) translateY(-10px);
    }
    50% {
      opacity: 0.8;
      transform: scale(1.05) translateY(-5px);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .zoom-dropdown-item {
    transition: all 0.2s ease;
    word-wrap: break-word;
    overflow-wrap: break-word;
    white-space: normal;
    box-sizing: border-box;
  }

  .zoom-dropdown-item:hover {
    transform: scale(1.02);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .dropdown-content {
    overflow-x: hidden;
    overflow-y: auto;
    box-sizing: border-box;
  }
`;

export function EmployeeList() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchedText, setSearchedText] = useState<string>("");
  const { theme: appTheme } = useTheme();
  const [filteredInfo, setFilteredInfo] = useState<{
    [key: string]: any;
    employmentPercentage?: string[] | null;
    billable?: boolean[];
    skills?: string[];
    employmentType?: EMPLOYEE_TYPE[];
  }>({});
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { userContext, currentRoute } = useAppStore();
  const [showEditableOption] = useState(
    currentRoute === "allocation" ? true : false
  );
  const [AllocationProjectName, setAllocationProjectName] = useState("");

  const [searchTermEmp, setSearchTermEmp] = useState("");
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState<
    Employee[]
  >([]);

  const [selectedExperienceFilter, setSelectedExperienceFilter] = useState<
    (number | "Not Set")[]
  >([]);
  const [searchTermExperience, setSearchTermExperience] = useState("");

  const [searchTermPractice, setSearchTermPractice] = useState("");
  const [selectedPracticeFilter, setSelectedPracticeFilter] = useState<
    (Practice | "Not Set")[]
  >([]);

  const [searchTermSkills, setSearchTermSkills] = useState("");
  const [selectedSkillsFilter, setSelectedSkillsFilter] = useState<string[]>(
    []
  );

  const [searchTermProject, setSearchTermProject] = useState<string>("");
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string[]>(
    []
  );

  const [, setSearchTermBillable] = useState("");
  const [selectedBillableFilter, setSelectedBillableFilter] = useState<
    boolean | null
  >(null);

  const [searchTermStatus, setSearchTermStatus] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string[]>(
    []
  );
  const [activeProject, setActiveProject] = useState<boolean>(true); // start with false
  const [, setSearchTermEmploymentPercentageFilter] = useState("");
  const [
    selectedEmploymentPercentageFilter,
    setSelectedEmploymentPercentageFilter,
  ] = useState<string[]>([]);

  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.textContent = zoomDropdownStyles;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);
  //// main scroll bar //
  useEffect(() => {
    const isDark = appTheme === "dark";
    const styleContent = `
      html::-webkit-scrollbar {
        width: 12px;
      }
      html::-webkit-scrollbar-track {
        background: ${isDark ? "#1a1a1a" : "#f1f1f1"};
      }
      html::-webkit-scrollbar-thumb {
        background: ${isDark ? "#4a4a4a" : "#c1c1c1"};
        border-radius: 6px;
      }
      html::-webkit-scrollbar-thumb:hover {
        background: ${isDark ? "#5a5a5a" : "#a8a8a8"};
      }
      html {
        scrollbar-width: thin;
        scrollbar-color: ${isDark ? "#4a4a4a #1a1a1a" : "#c1c1c1 #f1f1f1"};
      }
    `;
    const style = document.createElement("style");
    style.id = "page-scrollbar-styles";
    style.textContent = styleContent;

    document.getElementById("page-scrollbar-styles")?.remove();
    document.head.appendChild(style);
    return () => style.remove();
  }, [appTheme]);

  const filterEmployee = (
    employee: Employee,
    filters: {
      billable?: boolean[];
      employmentType?: EMPLOYEE_TYPE[];
    },
    searchText: string
  ) => {
    let matchesBillable = true;
    let matchesEmploymentType = true;

    if (filters.billable && filters.billable.length > 0) {
      matchesBillable = filters.billable.includes(employee.billable);
    }

    if (filters.employmentType && filters.employmentType.length > 0) {
      matchesEmploymentType = filters.employmentType.includes(
        employee.employmentType
      );
    }

    const matchesSearchText =
      searchText.trim() === "" ||
      [
        employee.genisysId,
        employee.displayName,
        employee.experience?.toString(),
        getPracticeName(employee.practice),
        employee.availability?.toString(),
        employee.skills,
        employee.projects,
        employee.status,
        getEmployeeType(employee.employmentType),
        getProjectBillableCategory(
          employee.billable
            ? ProjectBillableCategory.Billable
            : ProjectBillableCategory.NonBillable
        ),
        employee.employmentPercentage?.toString(),
      ].some(
        (field) =>
          field && field.toLowerCase().includes(searchText.toLowerCase())
      );

    return matchesBillable && matchesEmploymentType && matchesSearchText;
  };

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) =>
      filterEmployee(employee, filteredInfo, searchedText)
    );
  }, [employees, filteredInfo, searchedText]);

  const handleChange = (
    _: any,
    filters: {
      billable?: boolean[];
      employmentType?: EMPLOYEE_TYPE[];
    },
    __: any
  ) => {
    setFilteredInfo(filters);
  };

  const uniqueSkills = useMemo(() => {
    const allSkills = employees
      .map((emp) => emp.skills)
      .filter((skills) => skills && skills.trim() !== "")
      .flatMap((skills) =>
        skills
          .split(",")
          .map((skill) => skill.trim())
          .filter((skill) => skill !== "")
      )
      .filter((skill, index, array) => array.indexOf(skill) === index)
      .sort();
    return allSkills;
  }, [employees]);

  const uniquePractices = useMemo(() => {
    return [
      ...new Set(
        employees
          .map((emp) => emp.practice)
          .filter((practice) => practice !== null && practice !== undefined)
      ),
    ].sort();
  }, [employees]);

  const uniqueProjects = useMemo(() => {
    return [
      ...new Set(
        employees
          .map((emp) => emp.projects)
          .filter((project) => project && project.trim() !== "")
      ),
    ].sort();
  }, [employees]);

  const uniqueStatuses = useMemo(() => {
    return [
      ...new Set(
        employees
          .map((emp) => emp.status)
          .filter((status) => status && status.trim() !== "")
      ),
    ].sort();
  }, [employees]);

  const employeeOptions = Array.from(
    new Set(
      employees
        .map((emp) => emp.employmentPercentage ?? "")
        .filter((val) => val !== null && val !== undefined)
        .map((val) => String(val))
    )
  ).sort((a, b) => {
    if (a === "") return 1;
    if (b === "") return -1;
    return Number(b) - Number(a);
  });

  const columns: any = [
    {
      title: "EmpId",
      dataIndex: "genisysId",
      key: "genisysId",
      width: 80,
      render: (text: string, record: Employee) => {
        const { theme } = useTheme();

        return (
          <Tooltip title={text || "Not Set"} placement="topLeft">
            <a
              onClick={() => handleEmpIdClick(record)}
              style={{
                cursor: "pointer",
                color: theme === "dark" ? "#4da6ff" : "#1677ff",
                textDecoration: "none",
                display: "inline-block",
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.textDecoration = "underline")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.textDecoration = "none")
              }
            >
              {text || "Not Set"}
            </a>
          </Tooltip>
        );
      },
    },
    {
      title: "Employee",
      dataIndex: "genisysId",
      key: "genisysId",
      width: 120,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // Keep filtering state local until Apply
        const [tempSelection, setTempSelection] = useState<string[]>(
          selectedEmployeeFilter.map(emp => emp.genisysId)
        );
        const [localSearch, setLocalSearch] = useState(searchTermEmp);

        // Handle toggle an employee
        const handleToggle = (empId: string) => {
          setTempSelection(prev =>
            prev.includes(empId)
              ? prev.filter(id => id !== empId)
              : [...prev, empId]
          );
        };

        const handleSelectAll = () => {
          const filtered = employees
            .filter(
              emp =>
                emp.displayName.toLowerCase().includes(localSearch.toLowerCase()) ||
                emp.genisysId.toLowerCase().includes(localSearch.toLowerCase())
            )
            .map(emp => emp.genisysId);
          setTempSelection(filtered);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedEmployeeFilter([]);
          setSearchTermEmp("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          const selected = employees.filter(emp =>
            tempSelection.includes(emp.genisysId)
          );
          setSelectedEmployeeFilter(selected);
          setSearchTermEmp("");
          confirm({ closeDropdown: true });
          close();
        };

        const filteredEmployees = employees.filter(
          emp =>
            emp.displayName.toLowerCase().includes(localSearch.toLowerCase()) ||
            emp.genisysId.toLowerCase().includes(localSearch.toLowerCase())
        );

        const themed = {
          dropdown: {
            padding: 8,
            width: 230,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search employee"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} employee
                {tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredEmployees.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div style={themed.scroll}>
              {filteredEmployees.map(emp => {
                const isSelected = tempSelection.includes(emp.genisysId);
                return (
                  <div
                    key={emp.genisysId}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(emp.genisysId)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(emp.genisysId)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div>{emp.displayName}</div>
                      <div style={{ fontSize: "10px", color: theme === "dark" ? "#aaaaaa" : "#888" }}>
                        {emp.genisysId}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedEmployeeFilter.length
        ? selectedEmployeeFilter.map(emp => emp.genisysId)
        : null,
      onFilter: (_val: any, record: Employee) =>
        selectedEmployeeFilter.some(emp => emp.genisysId === record.genisysId),
      render: (_: string, record: Employee) => {
        const { theme } = useTheme();
        const name = record.displayName || "Not Set";
        return name !== "Not Set" ? (
          <Tooltip title={name} placement="right">
            <a
              onClick={() => handleEmployeeClick(record)}
              style={{
                cursor: "pointer",
                color: theme === "dark" ? "#4da6ff" : "#007bff",
                textDecoration: "none",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
                maxWidth: "100%",
              }}
            >
              {name}
            </a>
          </Tooltip>
        ) : (
          name
        );
      },
    },
    {
      title: "Experience",
      dataIndex: "experience",
      key: "experience",
      width: 120,
      render: (experience: number) => {
        const { theme } = useTheme();
        return (
          <span style={{ color: theme === "dark" ? "#ffffff" : "#000000" }}>
            {experience ? `${experience} years` : "Not Set"}
          </span>
        );
      },
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // temporary local states (until Apply clicked)
        const [tempSelection, setTempSelection] = useState<(number | "Not Set")[]>(selectedExperienceFilter);
        const [localSearch, setLocalSearch] = useState(searchTermExperience);

        // unique experiences from employees
        const uniqueExperiences = [...new Set(
          employees
            .map((emp: Employee) => emp.experience)
            .filter(exp => exp !== null && exp !== undefined && exp > 0)
        )].sort((a, b) => a - b);

        const allExperiencesWithNotSet: (number | "Not Set")[] = [...uniqueExperiences, "Not Set"];

        // filtering experiences by search
        const filteredExperiences = allExperiencesWithNotSet.filter(exp =>
          (exp === "Not Set" ? "Not Set" : `${exp} years`)
            .toLowerCase()
            .includes(localSearch.toLowerCase())
        );

        // toggle selection
        const handleToggle = (experience: number | "Not Set") => {
          setTempSelection(prev =>
            prev.includes(experience)
              ? prev.filter(e => e !== experience)
              : [...prev, experience]
          );
        };

        const handleSelectAll = () => {
          setTempSelection(filteredExperiences);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedExperienceFilter([]);
          setSearchTermExperience("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedExperienceFilter(tempSelection);
          setSearchTermExperience("");
          confirm({ closeDropdown: true });
          close();
        };

        // unified themed styles
        const themed = {
          dropdown: {
            padding: 8,
            width: 200,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div style={themed.dropdown}>
            <Input
              placeholder="Search experience"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              onKeyDown={e => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} experience{tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredExperiences.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div style={themed.scroll}>
              {filteredExperiences.map(exp => {
                const isSelected = tempSelection.includes(exp);
                const displayName = exp === "Not Set" ? "Not Set" : `${exp} years`;
                const key = exp === "Not Set" ? "not-set" : exp;
                return (
                  <div
                    key={key}
                    style={themed.item(isSelected)}
                    onClick={() => handleToggle(exp)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(exp)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{displayName}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button size="small" style={themed.button()} onClick={handleReset}>
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: selectedExperienceFilter.length ? selectedExperienceFilter : null,
      onFilter: (_val: any, record: Employee) => {
        if (!selectedExperienceFilter || selectedExperienceFilter.length === 0) return true;
        if (selectedExperienceFilter.includes("Not Set") && !record.experience) return true;
        return selectedExperienceFilter.includes(record.experience);
      },
    },
    {
      title: "Practice",
      dataIndex: "practice",
      key: "practice",
      width: 150,
      render: (practice: Practice) => {
        const { theme } = useTheme();
        const displayValue = practice ? getPracticeName(practice) : "Not Set";

        return (
          <Tooltip placement="right" title={displayValue}>
            <span
              style={{
                display: "inline-block",
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
            >
              {displayValue}
            </span>
          </Tooltip>
        );
      },
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // temporary local states (until Apply clicked)
        const [tempSelection, setTempSelection] = useState<(Practice | "Not Set")[]>(selectedPracticeFilter || []);
        const [localSearch, setLocalSearch] = useState(searchTermPractice);

        const handlePracticeToggle = (practice: Practice | "Not Set") => {
          setTempSelection(prev =>
            prev.includes(practice)
              ? prev.filter(p => p !== practice)
              : [...prev, practice]
          );
        };

        const handleSelectAll = () => {
          setTempSelection(filteredPractices as (Practice | "Not Set")[]);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const allPracticesWithNotSet = [...uniquePractices, "Not Set"];

        const filteredPractices = allPracticesWithNotSet.filter((practice) =>
          (practice === "Not Set"
            ? "Not Set"
            : getPracticeName(practice as Practice)
          )
            .toLowerCase()
            .includes(localSearch.toLowerCase())
        );

        const handleReset = () => {
          setTempSelection([]);
          setSelectedPracticeFilter([]);
          setSearchTermPractice("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedPracticeFilter(tempSelection);
          setSearchTermPractice("");
          confirm({ closeDropdown: true });
          close();
        };

        // unified themed styles (same as experience)
        const themed = {
          dropdown: {
            padding: 8,
            width: 250,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div className="zoom-dropdown" style={themed.dropdown}>
            <Input
              placeholder="Search practice"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} practice
                {tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredPractices.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div className="dropdown-content" style={themed.scroll}>
              {filteredPractices.map((practice) => {
                const isSelected = tempSelection.includes(practice as Practice | "Not Set");
                const displayName =
                  practice === "Not Set"
                    ? "Not Set"
                    : getPracticeName(practice as Practice);
                const key = practice === "Not Set" ? "not-set" : practice;

                return (
                  <div
                    key={key}
                    className="zoom-dropdown-item"
                    style={themed.item(isSelected)}
                    onClick={() => handlePracticeToggle(practice as Practice)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        handlePracticeToggle(practice as Practice)
                      }
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{displayName}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue:
        (selectedPracticeFilter?.length || 0) > 0
          ? selectedPracticeFilter
          : null,
      onFilter: (_value: any, record: any) => {
        if (!selectedPracticeFilter || selectedPracticeFilter.length === 0)
          return true;
        if (selectedPracticeFilter.includes("Not Set") && !record.practice)
          return true;
        return selectedPracticeFilter.some((p) => p === record.practice);
      },
    },
    {
      title: "Skills",
      dataIndex: "skills",
      key: "skills",
      width: 100,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // temporary local states (until Apply clicked)
        const [tempSelection, setTempSelection] = useState<string[]>(selectedSkillsFilter || []);
        const [localSearch, setLocalSearch] = useState(searchTermSkills);

        const allSkillsWithNotSet = [...uniqueSkills, "Not Set"];

        // filtering skills by search
        const filteredSkills = allSkillsWithNotSet.filter((skill) =>
          skill.toLowerCase().includes(localSearch.toLowerCase())
        );

        // toggle selection
        const handleSkillToggle = (skill: string) => {
          setTempSelection(prev =>
            prev.includes(skill)
              ? prev.filter(s => s !== skill)
              : [...prev, skill]
          );
        };

        const handleSelectAll = () => {
          setTempSelection(filteredSkills);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedSkillsFilter([]);
          setSearchTermSkills("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedSkillsFilter(tempSelection);
          setSearchTermSkills("");
          confirm({ closeDropdown: true });
          close();
        };

        // unified themed styles
        const themed = {
          dropdown: {
            padding: 8,
            width: 200,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div className="zoom-dropdown" style={themed.dropdown}>
            <Input
              placeholder="Search skills"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} skill
                {tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredSkills.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div className="dropdown-content" style={themed.scroll}>
              {filteredSkills.map((skill) => {
                const isSelected = tempSelection.includes(skill);
                return (
                  <div
                    key={skill}
                    className="zoom-dropdown-item"
                    style={themed.item(isSelected)}
                    onClick={() => handleSkillToggle(skill)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSkillToggle(skill)}
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{skill}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },

      filteredValue:
        (selectedSkillsFilter?.length || 0) > 0 ? selectedSkillsFilter : null,

      onFilter: (_value: any, record: any) => {
        if (!selectedSkillsFilter || selectedSkillsFilter.length === 0)
          return true;

        if (
          selectedSkillsFilter.includes("Not Set") &&
          (!record.skills || record.skills.trim() === "")
        ) {
          return true;
        }

        if (!record.skills || record.skills.trim() === "") return false;

        const skillsArray = record.skills
          .split(",")
          .map((s: string) => s.trim());
        return selectedSkillsFilter.some(
          (sel) => sel !== "Not Set" && skillsArray.includes(sel)
        );
      },

      render: (skills?: string) => {
        const { theme } = useTheme();

        if (!skills || skills.trim() === "") {
          return (
            <span
              style={{
                color: "#d54f22",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "inline-block",
                maxWidth: "100%",
              }}
            >
              Not Set
            </span>
          );
        }

        return (
          <Tooltip placement="right" title={skills}>
            <span
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "inline-block",
                maxWidth: "100%",
                color: theme === "dark" ? "#4da6ff" : "#007bff",
                cursor: "pointer",
              }}
            >
              {skills}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "Project",
      dataIndex: "projects",
      key: "projects",
      width: 150,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // temporary local states (until Apply clicked)
        const [tempSelection, setTempSelection] = useState<string[]>(selectedProjectFilter || []);
        const [localSearch, setLocalSearch] = useState(searchTermProject);

        // filtering projects by search
        const filteredProjects = uniqueProjects.filter((project) =>
          project.toLowerCase().includes(localSearch.toLowerCase())
        );

        // toggle selection
        const handleProjectToggle = (project: string) => {
          setTempSelection(prev =>
            prev.includes(project)
              ? prev.filter(p => p !== project)
              : [...prev, project]
          );
        };

        const handleSelectAll = () => {
          setTempSelection(filteredProjects);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedProjectFilter([]);
          setSearchTermProject("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedProjectFilter(tempSelection);
          setSearchTermProject("");
          confirm({ closeDropdown: true });
          close();
        };

        // unified themed styles
        const themed = {
          dropdown: {
            padding: 8,
            width: 300,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div className="zoom-dropdown" style={themed.dropdown}>
            <Input
              placeholder="Search project"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} project
                {tempSelection.length > 1 ? "s" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredProjects.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div className="dropdown-content" style={themed.scroll}>
              {filteredProjects.map((project) => {
                const isSelected = tempSelection.includes(project);
                return (
                  <div
                    key={project}
                    className="zoom-dropdown-item"
                    style={themed.item(isSelected)}
                    onClick={() => handleProjectToggle(project)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleProjectToggle(project)}
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{project}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue:
        (selectedProjectFilter?.length || 0) > 0 ? selectedProjectFilter : null,
      onFilter: (_value: any, record: Employee) =>
        selectedProjectFilter?.includes(record.projects) || false,
      render: (project: string) => {
        const { theme } = useTheme();
        const shortText =
          project?.length > 15 ? project.substring(0, 15) + "..." : project;

        return (
          <Tooltip title={project} placement="topLeft">
            <span
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "inline-block",
                maxWidth: "100%",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
            >
              {shortText}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      filterDropdown: ({ confirm, close, clearFilters }: FilterDropdownProps) => {
        const { theme } = useTheme();

        // temporary local states (until Apply clicked)
        const [tempSelection, setTempSelection] = useState<string[]>(selectedStatusFilter || []);
        const [localSearch, setLocalSearch] = useState(searchTermStatus);

        // filtering statuses by search
        const filteredStatuses = uniqueStatuses.filter((status) =>
          status.toLowerCase().includes(localSearch.toLowerCase())
        );

        // toggle selection
        const handleStatusToggle = (status: string) => {
          setTempSelection(prev =>
            prev.includes(status)
              ? prev.filter(s => s !== status)
              : [...prev, status]
          );
        };

        const handleSelectAll = () => {
          setTempSelection(filteredStatuses);
        };

        const handleDeselectAll = () => setTempSelection([]);

        const handleReset = () => {
          setTempSelection([]);
          setSelectedStatusFilter([]);
          setSearchTermStatus("");
          clearFilters?.();
          confirm({ closeDropdown: true });
        };

        const handleApply = () => {
          setSelectedStatusFilter(tempSelection);
          setSearchTermStatus("");
          confirm({ closeDropdown: true });
          close();
        };

        // unified themed styles
        const themed = {
          dropdown: {
            padding: 8,
            width: 250,
            backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
            border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
            borderRadius: 6,
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          input: {
            fontSize: "12px",
            marginBottom: 8,
            backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: theme === "dark" ? "#ffffff" : "#000000",
          },
          selectionCount: {
            marginBottom: 5,
            padding: 2,
            backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
            borderRadius: 4,
            fontSize: "12px",
            color: theme === "dark" ? "#90ee90" : "#1890ff",
          },
          button: (primary = false) => ({
            fontSize: "10px",
            backgroundColor: primary
              ? "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
            borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
            color: primary
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          }),
          item: (isSelected: boolean) => ({
            padding: "6px 8px",
            cursor: "pointer",
            borderRadius: 4,
            marginBottom: 2,
            backgroundColor: isSelected
              ? theme === "dark"
                ? "#1890ff20"
                : "#e6f7ff"
              : "transparent",
            border: isSelected
              ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
              : "1px solid transparent",
            color: theme === "dark" ? "#ffffff" : "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "12px",
          }),
          scroll: {
            maxHeight: 150,
            overflowY: "auto" as const,
            marginBottom: 8,
          },
        };

        return (
          <div className="zoom-dropdown" style={themed.dropdown}>
            <Input
              placeholder="Search status"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={themed.input}
              allowClear
            />

            {tempSelection.length > 0 && (
              <div style={themed.selectionCount}>
                {tempSelection.length} status
                {tempSelection.length > 1 ? "es" : ""} selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleSelectAll}
                disabled={filteredStatuses.length === 0}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleDeselectAll}
                disabled={tempSelection.length === 0}
              >
                Deselect All
              </Button>
            </div>

            <div className="dropdown-content" style={themed.scroll}>
              {filteredStatuses.map((status) => {
                const isSelected = tempSelection.includes(status);
                return (
                  <div
                    key={status}
                    className="zoom-dropdown-item"
                    style={themed.item(isSelected)}
                    onClick={() => handleStatusToggle(status)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleStatusToggle(status)}
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: 2, accentColor: "#1890ff" }}
                    />
                    <div style={{ flex: 1 }}>{status}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={themed.button()}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                size="small"
                type="primary"
                style={themed.button(true)}
                onClick={handleApply}
              >
                Apply ({tempSelection.length})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue:
        (selectedStatusFilter?.length || 0) > 0 ? selectedStatusFilter : null,
      onFilter: (_value: any, record: any) => {
        return selectedStatusFilter?.some((s) => s === record.status) || false;
      },
      render: (record: String, text: Employee) => {
        const { theme } = useTheme();

        if (text) {
          return record.length > 11 ? (
            <Tooltip placement="right" title={text.status}>
              <a
                style={{
                  textDecoration: "none",
                  color: theme === "dark" ? "#4da6ff" : "#007bff",
                }}
              >
                {text.status.substring(0, 11) + "..."}
              </a>
            </Tooltip>
          ) : record != "" ? (
            <span style={{ color: theme === "dark" ? "#ffffff" : "#000000" }}>
              {text.status}
            </span>
          ) : (
            ""
          );
        }
      },
    },
    {
      title: "Availability %",
      dataIndex: "availability",
      key: "availability",
      render: (text: number) => (text ? text + " %" : "Not Set"),
      hidden: true,
    },
    {
      title: "Billable",
      dataIndex: "billable",
      key: "billable",
      width: 100,

      render: (text: boolean) => {
        const { theme } = useTheme();
        const displayText = text
          ? getProjectBillableCategory(ProjectBillableCategory.Billable)
          : getProjectBillableCategory(ProjectBillableCategory.NonBillable);

        return (
          <Tooltip title={displayText} placement="right">
            <span
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "inline-block",
                maxWidth: "100%",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
            >
              {displayText}
            </span>
          </Tooltip>
        );
      },

      filterDropdown: (props: FilterDropdownProps) => {
        const { confirm, close, clearFilters } = props;
        const { theme } = useTheme();

        const billableOptions = [
          {
            value: true,
            label: getProjectBillableCategory(ProjectBillableCategory.Billable),
          },
          {
            value: false,
            label: getProjectBillableCategory(
              ProjectBillableCategory.NonBillable
            ),
          },
        ];

        const getThemedDropdownStyle = () => ({
          padding: 8,
          minWidth: 100,
          maxWidth: 150,
          backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
          border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
          borderRadius: 6,
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        const getThemedDropdownItemStyle = (isSelected: boolean) => ({
          padding: 8,
          cursor: "pointer",
          borderRadius: 4,
          margin: "2px 0",
          width: "100%",
          backgroundColor: isSelected
            ? theme === "dark"
              ? "#1890ff20"
              : "#e6f7ff"
            : "transparent",
          border: isSelected
            ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
            : "1px solid transparent",
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        const getThemedDropdownItemHoverStyle = () => ({
          backgroundColor: theme === "dark" ? "#2a2a2a" : "#f5f5f5",
        });

        const getThemedButtonStyle = () => ({
          fontSize: "10px",
          backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
          borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        return (
          <div className="zoom-dropdown" style={getThemedDropdownStyle()}>
            <div
              className="dropdown-content"
              style={{ maxHeight: 180, marginBottom: 8 }}
            >
              {billableOptions.map((option) => (
                <div
                  key={option.value.toString()}
                  className="zoom-dropdown-item"
                  style={getThemedDropdownItemStyle(
                    selectedBillableFilter === option.value
                  )}
                  onMouseEnter={(e) => {
                    Object.assign(e.currentTarget.style, {
                      ...getThemedDropdownItemStyle(
                        selectedBillableFilter === option.value
                      ),
                      ...getThemedDropdownItemHoverStyle(),
                    });
                  }}
                  onMouseLeave={(e) => {
                    Object.assign(
                      e.currentTarget.style,
                      getThemedDropdownItemStyle(
                        selectedBillableFilter === option.value
                      )
                    );
                  }}
                  onClick={() => {
                    setSelectedBillableFilter(option.value);
                    confirm();
                    close();
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={() => {
                  setSelectedBillableFilter(null);
                  clearFilters?.();
                  confirm();
                  close();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },

      filteredValue:
        selectedBillableFilter !== null ? [selectedBillableFilter] : null,
      onFilter: (value: any, record: any) => record.billable === value,
    },
    {
      title: "Employee Type",
      dataIndex: "employmentType",
      key: "employmentType",
      width: 150,
      render: (value: EMPLOYEE_TYPE) => {
        const { theme } = useTheme();
        return (
          <span style={{ color: theme === "dark" ? "#ffffff" : "#000000" }}>
            {getEmployeeType(value)}
          </span>
        );
      },
      filterDropdown: ({
        confirm,
        close,
        clearFilters,
      }: FilterDropdownProps) => {
        const { theme } = useTheme();
        const selectedValue = filteredInfo.employmentType?.[0] || null;

        const handleSelect = (type: EMPLOYEE_TYPE) => {
          const newFilter = selectedValue === type ? null : [type];

          setFilteredInfo((prev) => ({
            ...prev,
            employmentType: newFilter,
          }));

          if (!newFilter) {
            clearFilters?.();
          }

          confirm();
          close();
        };

        const getThemedDropdownStyle = () => ({
          padding: 8,
          minWidth: 150,
          maxWidth: 150,
          backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
          border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
          borderRadius: 6,
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        const getThemedDropdownItemStyle = (isSelected: boolean) => ({
          padding: 8,
          cursor: "pointer",
          borderRadius: 4,
          margin: "2px 0",
          width: "100%",
          backgroundColor: isSelected
            ? theme === "dark"
              ? "#1890ff20"
              : "#e6f7ff"
            : "transparent",
          border: isSelected
            ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
            : "1px solid transparent",
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        const getThemedDropdownItemHoverStyle = () => ({
          backgroundColor: theme === "dark" ? "#2a2a2a" : "#f5f5f5",
        });

        const getThemedButtonStyle = () => ({
          fontSize: "10px",
          backgroundColor: theme === "dark" ? "#2a2a2a" : "#ffffff",
          borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
          color: theme === "dark" ? "#ffffff" : "#000000",
        });

        return (
          <div className="zoom-dropdown" style={getThemedDropdownStyle()}>
            <div
              className="dropdown-content"
              style={{ maxHeight: 180, marginBottom: 8 }}
            >
              {[EMPLOYEE_TYPE.Permanent, EMPLOYEE_TYPE.Contract].map((type) => (
                <div
                  key={type}
                  className="zoom-dropdown-item"
                  style={getThemedDropdownItemStyle(selectedValue === type)}
                  onMouseEnter={(e) => {
                    Object.assign(e.currentTarget.style, {
                      ...getThemedDropdownItemStyle(selectedValue === type),
                      ...getThemedDropdownItemHoverStyle(),
                    });
                  }}
                  onMouseLeave={(e) => {
                    Object.assign(
                      e.currentTarget.style,
                      getThemedDropdownItemStyle(selectedValue === type)
                    );
                  }}
                  onClick={() => handleSelect(type)}
                >
                  {getEmployeeType(type)}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={() => {
                  setFilteredInfo((prev) => ({
                    ...prev,
                    employmentType: null,
                  }));
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      filteredValue: filteredInfo.employmentType || null,
      onFilter: (value: EMPLOYEE_TYPE, record: Employee) => {
        return record.employmentType === value;
      },
    },

    {
      title: "Employment(%)",
      dataIndex: "employmentPercentage",
      key: "employmentPercentage",
      width: 120,
      render: (employmentPercentage: string | number | undefined) => {
        const { theme } = useTheme();
        const displayText = employmentPercentage
          ? `${employmentPercentage}%`
          : "Not Set";

        return (
          <span
            style={{
              color: employmentPercentage
                ? theme === "dark"
                  ? "#ffffff"
                  : "#000000"
                : theme === "dark"
                  ? "#aaaaaa"
                  : "#888888",
            }}
          >
            {displayText}
          </span>
        );
      },
      filterDropdown: (props: FilterDropdownProps) => {
        const { confirm, close, clearFilters } = props;
        const { theme } = useTheme();

        const handlePercentageToggle = (percentage: string) => {
          const isSelected =
            selectedEmploymentPercentageFilter?.some((p) => p === percentage) ||
            false;
          if (isSelected) {
            setSelectedEmploymentPercentageFilter(
              selectedEmploymentPercentageFilter.filter((p) => p !== percentage)
            );
          } else {
            setSelectedEmploymentPercentageFilter([
              ...(selectedEmploymentPercentageFilter || []),
              percentage,
            ]);
          }
        };

        const handleSelectAll = () => {
          setSelectedEmploymentPercentageFilter([...employeeOptions]);
        };

        const handleDeselectAll = () => {
          setSelectedEmploymentPercentageFilter([]);
        };

        const getThemedDropdownStyle = () => ({
          padding: 8,
          width: 180,
          backgroundColor: theme === "dark" ? "#1f1f1f" : "#ffffff",
          border: `1px solid ${theme === "dark" ? "#424242" : "#d9d9d9"}`,
          borderRadius: 6,
          color: theme === "dark" ? "#ffffff" : "#000000",
          boxShadow:
            theme === "dark"
              ? "0 4px 12px rgba(0, 0, 0, 0.3)"
              : "0 4px 12px rgba(0, 0, 0, 0.15)",
        });

        const getThemedSelectionCountStyle = () => ({
          marginBottom: 8,
          padding: 6,
          backgroundColor: theme === "dark" ? "#1a472a" : "#f0f8ff",
          borderRadius: 4,
          fontSize: "12px",
          color: theme === "dark" ? "#90ee90" : "#1890ff",
          textAlign: "center" as const,
          fontWeight: "500",
        });

        const getThemedButtonStyle = (
          variant: "default" | "primary" = "default"
        ) => ({
          fontSize: "10px",
          backgroundColor:
            variant === "primary"
              ? theme === "dark"
                ? "#1890ff"
                : "#1890ff"
              : theme === "dark"
                ? "#2a2a2a"
                : "#ffffff",
          borderColor: theme === "dark" ? "#424242" : "#d9d9d9",
          color:
            variant === "primary"
              ? "#ffffff"
              : theme === "dark"
                ? "#ffffff"
                : "#000000",
          transition: "all 0.2s ease-in-out",
          transform: "scale(1)",
        });

        const getThemedDropdownItemStyle = (isSelected: boolean) => ({
          padding: "8px 10px",
          cursor: "pointer",
          borderRadius: 6,
          marginBottom: 3,
          fontSize: "12px",
          backgroundColor: isSelected
            ? theme === "dark"
              ? "#1890ff20"
              : "#e6f7ff"
            : "transparent",
          border: isSelected
            ? `1px solid ${theme === "dark" ? "#1890ff" : "#91d5ff"}`
            : "1px solid transparent",
          color: theme === "dark" ? "#ffffff" : "#000000",
          transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
          transform: "scale(1)", // Default scale
          boxShadow: isSelected
            ? theme === "dark"
              ? "0 2px 6px rgba(24, 144, 255, 0.2)"
              : "0 2px 6px rgba(24, 144, 255, 0.15)"
            : "none",
        });

        const getThemedDropdownItemHoverStyle = () => ({
          backgroundColor: theme === "dark" ? "#2a2a2a" : "#f5f5f5",
          transform: "scale(1.05)",
          boxShadow:
            theme === "dark"
              ? "0 4px 12px rgba(255, 255, 255, 0.1)"
              : "0 4px 12px rgba(0, 0, 0, 0.1)",
          borderColor: theme === "dark" ? "#555555" : "#b3b3b3",
        });

        const getThemedScrollbarStyle: any = () => ({
          maxHeight: 150,
          overflowY: "auto" as const,
          overflowX: "hidden" as const,
          marginBottom: 8,
          ...(theme === "dark" && {
            scrollbarWidth: "thin",
            scrollbarColor: "#424242 #1f1f1f",
          }),
        });

        return (
          <div className="zoom-dropdown" style={getThemedDropdownStyle()}>
            {(selectedEmploymentPercentageFilter?.length || 0) > 0 && (
              <div style={getThemedSelectionCountStyle()}>
                {selectedEmploymentPercentageFilter?.length || 0} percentage
                {(selectedEmploymentPercentageFilter?.length || 0) > 1
                  ? "s"
                  : ""}{" "}
                selected
              </div>
            )}

            <div style={{ marginBottom: 8, display: "flex", gap: 4 }}>
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={handleSelectAll}
                disabled={employeeOptions.length === 0}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                Select All
              </Button>
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={handleDeselectAll}
                disabled={
                  (selectedEmploymentPercentageFilter?.length || 0) === 0
                }
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                Deselect All
              </Button>
            </div>

            <div className="dropdown-content" style={getThemedScrollbarStyle()}>
              {employeeOptions.map((percentage) => {
                const isSelected =
                  selectedEmploymentPercentageFilter?.some(
                    (p) => p === percentage
                  ) || false;
                return (
                  <div
                    key={percentage || "NotSet"}
                    className="zoom-dropdown-item"
                    style={{
                      ...getThemedDropdownItemStyle(isSelected),
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                    onMouseEnter={(e) => {
                      Object.assign(e.currentTarget.style, {
                        ...getThemedDropdownItemStyle(isSelected),
                        ...getThemedDropdownItemHoverStyle(),
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      });
                    }}
                    onMouseLeave={(e) => {
                      Object.assign(e.currentTarget.style, {
                        ...getThemedDropdownItemStyle(isSelected),
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      });
                    }}
                    onClick={() => handlePercentageToggle(percentage)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handlePercentageToggle(percentage)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        accentColor: theme === "dark" ? "#1890ff" : "#1890ff",
                        transform: "scale(1.1)",
                        cursor: "pointer",
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        color: theme === "dark" ? "#ffffff" : "#000000",
                        fontWeight: isSelected ? "500" : "400",
                        fontSize: "13px",
                      }}
                    >
                      {percentage ? `${percentage}%` : "Not Set"}
                    </div>
                    {isSelected && (
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor:
                            theme === "dark" ? "#1890ff" : "#1890ff",
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Button
                size="small"
                style={getThemedButtonStyle()}
                onClick={() => {
                  setSelectedEmploymentPercentageFilter([]);
                  clearFilters && clearFilters();
                  confirm();
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                Reset
              </Button>
              <Button
                type="primary"
                size="small"
                style={getThemedButtonStyle("primary")}
                onClick={() => {
                  confirm();
                  close();
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                  e.currentTarget.style.boxShadow =
                    theme === "dark"
                      ? "0 4px 12px rgba(24, 144, 255, 0.4)"
                      : "0 4px 12px rgba(24, 144, 255, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                Apply ({selectedEmploymentPercentageFilter?.length || 0})
              </Button>
            </div>
          </div>
        );
      },
      filteredValue:
        (selectedEmploymentPercentageFilter?.length || 0) > 0
          ? selectedEmploymentPercentageFilter
          : null,
      onFilter: (_value: any, record: EmployeePercentAge) => {
        if ((selectedEmploymentPercentageFilter?.length || 0) === 0)
          return true;

        const empPercentage = record.employmentPercentage;
        return (
          selectedEmploymentPercentageFilter?.some((filterValue) => {
            if (filterValue === "") {
              return (
                empPercentage === null ||
                empPercentage === undefined ||
                empPercentage === ""
              );
            }
            return empPercentage?.toString() === filterValue;
          }) || false
        );
      },
    },

    {
      title: "Termination Date",
      dataIndex: "terminationDate",
      key: "terminationDate",
      width: 150,
      render: (text: Date) =>
        text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    ...(showEditableOption
      ? [
        {
          title: "Actions",
          key: "actions",
          width: 100,
          render: (_: string, employee: Employee) => {
            return (
              <>
                <EmployeeDialog
                  employee={employee}
                  onSave={(data) => handleUpdate(employee.id, data)}
                  trigger={<Button icon={<Edit className="h-4 w-4 " />} />}
                />

                {userContext?.role === UserRole.SD && (
                  <Button
                    type="link"
                    danger
                    icon={<Trash2 className="h-4 w-4" />}
                    onClick={() => handleDelete(employee.id)}
                  />
                )}
              </>
            );
          },
        },
      ]
      : []),
  ];

  const nestedColumns = [
    {
      title: "Projects",
      dataIndex: "prjName",
      key: "prjName",
    },
    {
      title: "Allocation",
      dataIndex: "allocation",
      key: "allocation",
      render: (text: number) => text + " %",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (text: PROJECT_STATUS) => getProjectStatus(text),
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      render: (text: Date) =>
        text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      render: (text: Date) =>
        text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    ...(showEditableOption
      ? [
        {
          title: "Actions",
          key: "actions",
          render: (_: any, allocation: Allocation) => (
            <>
              <AllocationDialog
                allocation={allocation}
                onSave={(data) =>
                  handleAllocationUpdate(allocation.prjAssId, data)
                }
                trigger={
                  <Button>
                    <Edit className="h-4 w-4" />
                  </Button>
                }
              />
              <Button
                type="link"
                danger
                onClick={() => handleDeleteAllocation(allocation.prjAssId)}
              >
                <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
              </Button>
            </>
          ),
        },
      ]
      : []),
  ];

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees(showEditableOption);
      const projectId = sessionStorage.getItem("projectId");
      const employeeId = sessionStorage.getItem("employeeId");

      if (projectId) {
        const projectAllocation = await getAllocation();

        const employeeIdData: string[] = [];

        projectAllocation.forEach((alloc) => {
          if (
            alloc.prjCode === projectId &&
            new Date(alloc.endDate) >= new Date()
          ) {
            employeeIdData.push(alloc.genisysId);
            setAllocationProjectName(alloc.prjName);
          } else if (
            alloc.prjCode === projectId &&
            new Date(alloc.endDate) <= new Date()
          ) {
            setAllocationProjectName(alloc.prjName);
          }
        });

        const matchingAllocation: any[] = data.filter((item) => {
          if (employeeIdData.includes(item.genisysId)) {
            return item;
          }
        });
        setEmployees(matchingAllocation);
      } else if (employeeId) {
        const projectAllocation = await getAllocation();

        const employeeIdData: string[] = [];

        projectAllocation.forEach((alloc) => {
          if (
            alloc.genisysId === employeeId &&
            new Date(alloc.endDate) >= new Date()
          ) {
            employeeIdData.push(alloc.genisysId);
            setAllocationProjectName(alloc.prjName);
          }
        });

        const matchingAllocation: any[] = data.filter((item) => {
          if (employeeIdData.includes(item.genisysId)) {
            return item;
          }
        });
        setEmployees(matchingAllocation);
      } else {
        setEmployees(data);
      }
    } catch (error) {
      console.error("Failed to load employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const syncedEmployees = await getEmployees(true, syncing);
      setEmployees(syncedEmployees);
      loadEmployees();
    } catch (error) {
      console.error("Error syncing employees:", error);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdate = async (id: string, data: EmployeeFormData) => {
    try {
      const updatedEmployee = await updateEmployee(id, data);
      setEmployees(
        employees.map((emp) => (emp.id === id ? updatedEmployee : emp))
      );
      toast.success("Employee updated successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      console.error("Failed to update Employee:", error);
      toast.error("Failed to update Employee.", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleSaveAllocation = async (data: AllocationFormData) => {
    try {
      const savedAllocation = await saveAllocation(data);
      const additionalData = {
        Practice: data.practice,
        skills: data.skills,
        experience: data.experience,
      };
      const savedAllocationWithAdditionalData = {
        ...savedAllocation,
        ...additionalData,
      };
      setEmployees((employees) =>
        employees.map((employee) => {
          if (employee.id === data.genisysId) {
            return {
              ...employee,
              projectAssignmentList: [
                ...employee.projectAssignmentList,
                savedAllocationWithAdditionalData,
              ],
            };
          }
          return employee;
        })
      );
      loadEmployees();
      toast.success("Allocation saved successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to save allocation.", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleAllocationUpdate = async (
    prjAssId: string,
    data: AllocationFormData
  ) => {
    try {
      const updatedAllocation = await updateProjectAllocation(prjAssId, data);
      setEmployees((employees) =>
        employees.map((employee) => {
          if (employee.projectAssignmentList) {
            const updatedProjectAssignmentList =
              employee.projectAssignmentList.map((assignment) =>
                assignment.prjAssId === prjAssId
                  ? { ...assignment, ...updatedAllocation }
                  : assignment
              );
            return {
              ...employee,
              projectAssignmentList: updatedProjectAssignmentList,
            };
          }
          return employee;
        })
      );
      loadEmployees();
      toast.success("Project allocation updated successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to update project allocation.", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleDeleteAllocation = async (prjAssId: string) => {
    if (window.confirm("Are you sure you want to delete this allocation?")) {
      try {
        await deleteAllocation(prjAssId);
        loadEmployees();
        toast.success("Allocation deleted successfully!", {
          style: { fontSize: "12px" },
        });
      } catch (error) {
        console.error("Failed to delete project allocation:", error);
        toast.error("Failed to delete project allocation.", {
          style: { fontSize: "12px" },
        });
      }
    }
  };

  const handleReset = () => {
    setSearchedText("");
    setFilteredInfo({});
    setSelectedEmployee(null);
    setSelectedEmployeeFilter([]);
    setSearchTermEmp("");
    setSelectedPracticeFilter([]);
    setSearchTermPractice("");
    setSelectedProjectFilter([]);
    setSearchTermProject("");
    setSelectedBillableFilter(null);
    setSearchTermBillable("");
    setSelectedStatusFilter([]);
    setSearchTermStatus("");
    setSelectedSkillsFilter([]);
    setSearchTermSkills("");
    setSelectedEmploymentPercentageFilter([]);
    setSearchTermEmploymentPercentageFilter("");

    loadEmployees();
  };

  const handleEmpIdClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleEmployeeClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedEmployee(null);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this Employee?")) {
      try {
        await deleteEmployee(id);

        setEmployees((prevEmployees) =>
          prevEmployees.filter((employee) => employee.id !== id)
        );
        toast.success("Employee Deleted Successfully!", {
          style: { fontSize: "12px" },
        });
      } catch (error) {
        toast.error("Failed to Delete Employee.", {
          style: { fontSize: "12px" },
        });
      }
    }
  };
  // handle switch for active and all project
  const onChangeSwitch = (checked: boolean) => {
    setActiveProject(checked);
  };
  if (loading) {
    return (
      <ThemeProvider>
        <LoadingSpinner />
      </ThemeProvider>
    );
  }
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
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-6">
              <h4 className="text-3xl font-bold tracking-tight">
                {showEditableOption ? "Allocation" : "Employee Search"}
              </h4>
              {showEditableOption ? (
                <div className="flex items-center bg-white rounded-full px-3 py-1 shadow-sm gap-2 focus:outline-none bg-background dark:bg-muted/20 dark:text-foreground whitespace-nowrap dark:border">
                  <>
                    <h6 className="text-sm font-medium">All</h6>
                    <Switch
                      style={{ width: 50 }}
                      checked={activeProject === true}
                      onChange={onChangeSwitch}
                    />
                    <h6 className="text-sm font-medium">Active</h6>
                  </>
                </div>
              ) : (
                <div></div>
              )}
            </div>
            {AllocationProjectName && (
              <span className="text-sm font-medium  text-gray-600">
                Project : {AllocationProjectName}
              </span>
            )}
          </div>

          <div className="flex items-center">
            <Input.Search
              className="p-2 w-64"
              placeholder="Search Employee"
              value={searchedText}
              onSearch={(value) => {
                setSearchedText(value);
              }}
              onChange={(e) => {
                setSearchedText(e.target.value);
              }}
              allowClear
            />
            <Button className="w-34 mr-2" onClick={handleReset}>
              Reset
            </Button>
            <Button
              className="w-30 mr-2"
              onClick={handleSync}
              disabled={syncing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`}
              />
              {syncing ? "Syncing..." : "Sync from AD"}
            </Button>

            <AllocationDialog onSave={handleSaveAllocation} />
          </div>
        </div>
        <Table
          loading={loading}
          columns={columns}
          dataSource={filteredEmployees}
          locale={{
            emptyText: searchedText
              ? `No employees found matching "${searchedText}"`
              : "No employees found",
          }}
          expandable={{
            expandRowByClick: true,
            rowExpandable: (record) => record.projectAssignmentList.length > 0,
            expandedRowRender: (record) => (
              <Table
                rowKey="_id"
                dataSource={record.projectAssignmentList}
                columns={nestedColumns}
                pagination={false}
                className="nested-table"
              ></Table>
            ),
          }}
          onChange={handleChange}
          rowKey="_id"
          scroll={{ x: "105vw", y: "calc(100vh - 300px)" }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} employees${searchedText ? ` (filtered)` : ""
              }`,
            pageSizeOptions: ["10", "25", "50", "100"],
            defaultPageSize: 25,
          }}
        ></Table>
        {selectedEmployee && isDialogOpen && (
          <EmployeeAllocationDialog
            employee={selectedEmployee}
            open={isDialogOpen}
            onClose={handleDialogClose}
          />
        )}
      </div>
    </ConfigProvider>
  );
}