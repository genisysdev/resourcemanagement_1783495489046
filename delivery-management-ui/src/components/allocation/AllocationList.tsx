import { useState, useEffect } from "react";
import { Input, Table, Button, ConfigProvider, theme ,Tooltip} from "antd";
import { Allocation, AllocationFormData } from "@/models/allocation";
import { Trash2, Edit } from "lucide-react";
import { format } from "date-fns";
import { ALLOCATION_DATE_FORMAT } from "@/lib/constants";
import {
  deleteAllocation,
  getAllocation,
  saveAllocation,
  updateProjectAllocation,
} from "@/lib/api/projectAllocation";
import { AllocationDialog } from "./AllocationDialog";
import { toast, ToastContainer } from "react-toastify";
import { PROJECT_STATUS } from "@/lib/enum/projectEnum";
import { getProjectStatus } from "@/lib/utils/projectUtils";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { getPracticeName } from "@/lib/utils/practiceUtils";
import { Practice } from "@/models/employee/practice";
import EmployeeAllocationDialog from "@/components/reporters/EmployeeAllocationDetails";

export const AllocationList = () => {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchedText, setSearchedText] = useState<string>("");
  const { theme: appTheme } = useTheme();
  const [filteredInfo, setFilteredInfo] = useState<{ practice?: Practice[] }>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Allocation | null>(null);

  const filterAllocation = (allocation: Allocation, filters: { practice?: Practice[] }, searchText: string) => {
      let matchesPractice = true;

      if (filters.practice && filters.practice.length > 0) {
        matchesPractice = filters.practice.includes(allocation.practice);
      }
      const matchesSearchText = (
        allocation.genisysId.toLowerCase().includes(searchText.toLowerCase()) ||
        allocation.displayName.toLowerCase().includes(searchText.toLowerCase()) ||
        allocation.experience?.toString().toLowerCase().includes(searchText.toLowerCase()) ||
        getPracticeName(allocation.practice).toLowerCase().includes(searchText.toLowerCase()) ||
        allocation.prjName.toLowerCase().includes(searchText.toLowerCase()) ||
        allocation.prjCode.toLowerCase().includes(searchText.toLowerCase()) ||
        allocation.skills.toLowerCase().includes(searchText.toLowerCase())  ||
        ((allocation.allocation)+"%").toLowerCase().includes(searchText.toLowerCase()) 
      );
      return matchesPractice && matchesSearchText;
    };
    const handleChange = (_: any, filters: { billable?: boolean[]; practice?: Practice[] }, __: any) => {
      setFilteredInfo(filters);
    };
  
    useEffect(() => {
      handleChange(null, filteredInfo, null);
    }, [searchedText, filteredInfo]);
 
  const columns = [
    {
      title: "Employee",
      dataIndex: "empInfo",
      key: "empInfo",
      render: (_: string, record: Allocation) =>(
        <a
         onClick={() => handleEmployeeClick(record)}
         style={{ cursor: 'pointer', color: '#007bff' }}
        >
         {record.displayName} ({record.genisysId})
       </a>
      ),
    },
    {
      title: "Project",
      dataIndex: "prjInfo",
      key: "prjInfo",
      render: (_: string, record: Allocation) =>
        `${record.prjName} (${record.prjCode})`,
      filteredValue: [searchedText],
      onFilter: (value: any, record: Allocation) => filterAllocation(record, filteredInfo, value),
    },
    {
      title: "Experience",
      dataIndex: "experience",
      key: "experience",
      render: (text: number) => (text ? `${text} years` : "Not Set"),
    },
    {
      title: "Practice",
      dataIndex: "practice",
      key: "practice",
      render: (practice: Practice) => practice ? getPracticeName(practice) : "Not Set",
      filters: [
        { text: getPracticeName(Practice.Cloud), value: Practice.Cloud },
        { text: getPracticeName(Practice.DataManagement), value: Practice.DataManagement },
        { text: getPracticeName(Practice.DigitalFuturing), value: Practice.DigitalFuturing },
        { text: getPracticeName(Practice.EnterpriseSolutions), value: Practice.EnterpriseSolutions },
        { text: getPracticeName(Practice.Management), value: Practice.Management },
      ],
      onFilter: (value: any, record: Allocation) => record.practice === value,
      filteredValue: filteredInfo.practice || null
      
    },
    {
      title: "Skills",
      dataIndex: "skills",
      key: "skills",
      render: (record: string, text: Allocation) => {
              if (text) {
                return (record.length > 10) ? <Tooltip placement="right" title={text.skills}>
                  <a style={{
                    "textDecoration": "none",
                  }}>{text.skills.substring(0, 10) + "..."}</a>
                </Tooltip> : (record != "") ? text.skills : "No Set";
              }
      
            },
    },  
    {
      title: "Allocation %",
      dataIndex: "allocation",
      key: "allocation",
      render: (text: string) => (text ? `${text}%` : "Not Set"),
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
      render: (text: any) => format(new Date(text), ALLOCATION_DATE_FORMAT),
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      render: (text: any) => format(new Date(text), ALLOCATION_DATE_FORMAT),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, allocation: Allocation) => (
        <>
          <AllocationDialog
            allocation={allocation}
            onSave={(data) => handleUpdate(allocation.prjAssId, data)}
            trigger={
              <Button>
                <Edit className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            type="link"
            danger
            onClick={() => handleDelete(allocation.prjAssId)}
          >
            <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
          </Button>
        </>
      ),
    },
  ];
  useEffect(() => {
    loadAllocation();
  }, []);

  const handleEmployeeClick = (employee: Allocation) => {
    setSelectedEmployee(employee);
    setIsDialogOpen(true); 
  };
  
  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedEmployee(null);
  };

  const loadAllocation = async () => {
    try {
      const data = await getAllocation();
      const projectId = sessionStorage.getItem("projectId");
      const employeeId = sessionStorage.getItem("employeeId");
      if (projectId === null && employeeId === null) {
        setAllocations(data);
      } else {
        const matchingAllocation = data?.filter(
          (item) => 
            (projectId === null || item?.prjCode === projectId) &&
            (employeeId === null || item?.genisysId === employeeId)
        );
        setAllocations(matchingAllocation);
      }
    } catch (error) {
      console.error("Failed to load project Allocation:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (prjAssId: string) => {
    if (window.confirm("Are you sure you want to delete this allocation?")) {
      try {
        await deleteAllocation(prjAssId);
        setAllocations(
          allocations.filter((allocation) => allocation.prjAssId !== prjAssId)
        );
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

  const handleSave = async (data: AllocationFormData) => {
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
      setAllocations([...allocations, savedAllocationWithAdditionalData]);
      toast.success("Project Assign saved successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to save allocation.", {
        style: { fontSize: "12px" },
      });
    }
  };

  const handleUpdate = async (prjAssId: string, data: AllocationFormData) => {
    try {
      const updatedData = await updateProjectAllocation(prjAssId, data);
      const additionalData = { Practice: data.practice,skills : data.skills,experience : data.experience};
      const updatedAllocationWithAdditionalData = { ...updatedData, ...additionalData };

      setAllocations(
          allocations.map((allocation) => (allocation.prjAssId === prjAssId
            ? updatedAllocationWithAdditionalData : allocation))
      );
      toast.success("Project allocation updated successfully!", {
        style: { fontSize: "12px" },
      });
    } catch (error) {
      toast.error("Failed to update project allocation.", {
        style: { fontSize: "12px" },
      });
    }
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
         algorithm: appTheme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
        components: {
          Table: {
        headerBg: "#005BAC",
        headerColor: "#ffffff",
        rowHoverBg: "#cfe6fb",
        borderColor: "#d9d9d9",
      },
        },
      }}
    >
      <div className="space-y-1">
        <ToastContainer />
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold tracking-tight">Assign Project</h2>
          <div className="flex items-center">
            <Input.Search
              className="p-4"
              placeholder="Search Allocation"
              onSearch={(value) => {
                setSearchedText(value);
              }}
              onChange={(e) => {
                setSearchedText(e.target.value);
              }}
            />
            <AllocationDialog onSave={handleSave} />
          </div>
        </div>
        <Table
          size="small"
          loading={loading}
          columns={columns}
          onChange={handleChange}
          dataSource={allocations}
          rowKey="_id"
          scroll={{ y: `calc(100vh - 300px)` }}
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
};
