import { useEffect, useState } from "react";
import { Table, Button, ConfigProvider, theme } from "antd";
import { FileSpreadsheet } from "lucide-react";
import { EmpFilteredData } from '@/models/emp-filter';
import { AllocationFilteredData } from '@/models/allocation-filter';
import { getEmpData, getAllocationData } from "@/lib/api/dashboard";
import { ProjectBillableCategory, PROJECT_ROLE } from "@/lib/enum/projectEnum";
import { getProjectBillableCategory, getProjectRole } from "@/lib/utils/projectUtils";
import { format } from "date-fns";
import { useTheme } from '@/components/theme/theme-provider';
import { LoadingSpinner } from "../common/LoadingSpinner";
import { EMP_FILTER_TYPE } from "@/lib/enum/dashboard";
import { exportToExcelWithExcelJS } from "@/lib/utils/exportExcelExcelJs";
import { getEmpFilterType } from "@/lib/utils/dashboardUtils";
import { useAppStore } from "@/lib/store";

export function EmployeeAllocationFilter({
  filterBy,
}: {
  filterBy: number;
}) {
  const [loading, setLoading] = useState(false);
  const [searchedText, _] = useState<string>("");
  const [displayEmployees, setDisplayEmployees] = useState<EmpFilteredData[]>([]);
  const [displayAllocation, setDisplayAllocation] = useState<AllocationFilteredData[]>([]);
  const [isEmpTableVisible, setIsEmpTableVisible] = useState(false);
  const [isAllocationTableVisible, setIsAllocationTableVisible] = useState(false);
  const { theme: appTheme } = useTheme();
  const { setCurrentRoute } = useAppStore();

  // Fetch the data based on the selected filter
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (filterBy === EMP_FILTER_TYPE.NonBillable || filterBy === EMP_FILTER_TYPE.Exit || filterBy === EMP_FILTER_TYPE.Unassigned || filterBy === EMP_FILTER_TYPE.BilledResigned || filterBy === EMP_FILTER_TYPE.UnbilledResigned) {
          const empData = await getEmpData(filterBy);
          setDisplayEmployees(empData);
          setIsEmpTableVisible(true);
          sessionStorage.setItem(filterBy.toString(), JSON.stringify(empData));
          setIsAllocationTableVisible(false);
        } else {
          const allocationData = await getAllocationData(filterBy);
          setDisplayAllocation(allocationData);
          setIsEmpTableVisible(false);
          sessionStorage.setItem(filterBy.toString(), JSON.stringify(allocationData));
          setIsAllocationTableVisible(true);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

  }, [filterBy]);

  if (loading) {
    return <LoadingSpinner />;
  }
  const empTableColumns = [
    {
      title: "Employee",
      dataIndex: "genisysId",
      key: "genisysId",
      filteredValue: [searchedText],
      render: (_: string, record: EmpFilteredData) => `${record.displayName} ${record.genisysId}`,
    },
    {
      title: "Email",
      dataIndex: "emailId",
      key: "emailId",
      render: (text: string) => text || "Not Set",
    },
    {
      title: "Billable",
      dataIndex: "billable",
      key: "billable",
      render: (text: boolean) => text ? getProjectBillableCategory(ProjectBillableCategory.Billable) : getProjectBillableCategory(ProjectBillableCategory.NonBillable),
    },
    {
      title: "Office Location",
      dataIndex: "officeLocation",
      key: "officeLocation",
      render: (text: string) => text || "Not Set",
    },
    {
      title: "Joining Date",
      dataIndex: "joiningDate",
      key: "joiningDate",
      render: (text: Date) => text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    {
      title: "Termination Date",
    width: "500px",
      dataIndex: "terminationDate",
      key: "terminationDate",
      render: (text: Date) => text ? format(new Date(text), "MMM d, yyyy") : "NA",
    }
  ];

  const allocationTableColumns = [
    {
      title: "Employee",
      dataIndex: "genisysId",
      key: "genisysId",
      filteredValue: [searchedText],
      render: (_: string, record: AllocationFilteredData) => (
        <span
          className="cursor-pointer text-blue-600 hover:underline"
          onClick={() => handleEmployeeClick(record?.genisysId)}
        >
          {record.displayName} {record.genisysId}
        </span>
      ),
    },
    {
      title: "Project",
      dataIndex: "prjName",
      key: "prjName",
      render: (_: string, record: AllocationFilteredData) => `${record.prjName} (${record.prjCode != undefined ? record.prjCode : "NA"})`,
    },
    {
      title: "Project Role",
      dataIndex: "prjRole",
      key: "prjRole",
      render: (text: PROJECT_ROLE) => getProjectRole(text),
    },
    {
      title: "Billed Allocation %",
      dataIndex: "allocation",
      key: "allocation",
      render: (_: string, record: AllocationFilteredData) => `${record.allocation}`,
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      render: (text: Date) => text ? format(new Date(text), "MMM d, yyyy") : "NA",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      render: (text: Date) => text ? format(new Date(text), "MMM d, yyyy") : "NA",
    }
  ];

  const handleEmployeeClick = (genisysId: any) => {
    if (genisysId?.length > 0) {
      setCurrentRoute("allocation");
      sessionStorage.setItem("employeeId", genisysId);
    }
  };

  return (
    <>
      <ConfigProvider
        theme={{
          algorithm: appTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
          components: {
            Table: {
              headerBg: 'transparent',
              headerColor: 'inherit',
              rowHoverBg: 'rgba(0, 0, 0, 0.04)',
              headerSplitColor: 'transparent',
              borderColor: 'hsl(var(--border))',
            },
          },
        }}
      >
        <div className="flex justify-between items-center py-3">
          <div className="border dark:text-black  bg-gradient-to-r from-blue-300 to-blue-400 bg-white  rounded-lg p-2 text-sm font-medium">
            {getEmpFilterType(filterBy)}
          </div>

          <div className="flex justify-end">
            <Button className="text-sm font-medium"
              onClick={() => {
                if (isEmpTableVisible) {
                  // exportToExcel(empTableColumns, displayEmployees, getEmpFilterType(filterBy));
                  exportToExcelWithExcelJS(empTableColumns, displayEmployees, getEmpFilterType(filterBy))
                } else if (isAllocationTableVisible) {
                  exportToExcelWithExcelJS(allocationTableColumns, displayAllocation, getEmpFilterType(filterBy))
                  // exportToExcel(allocationTableColumns, displayAllocation, getEmpFilterType(filterBy));
                }
              }}
            >
              Download <FileSpreadsheet className="w-5 h-5 text-green-500" />
            </Button>
          </div>
        </div>

        {isEmpTableVisible && (
          <Table
            loading={loading}
            columns={empTableColumns}
            dataSource={displayEmployees}
            rowKey="_id"
          />
        )}

        {isAllocationTableVisible && (
          <Table
            loading={loading}
            columns={allocationTableColumns}
            dataSource={displayAllocation}
            rowKey="_id"
          />
        )}

      </ConfigProvider>
    </>
  );
}
