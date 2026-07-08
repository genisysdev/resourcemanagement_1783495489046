import { useEffect, useState } from "react";
import { Table, ConfigProvider, theme, Button } from "antd";
import { getProjectRole } from "@/lib/utils/projectUtils";
import { useTheme } from '@/components/theme/theme-provider';
import { LoadingSpinner } from "../common/LoadingSpinner";
import { getMasterEmpData } from "@/lib/api/employees";
import { AllEmployeeData } from "@/models/employee/all-employees";
import { getAllProjects } from "@/lib/api/projects";
import { FileSpreadsheet } from "lucide-react";
import { getEmployeeType } from "@/lib/utils/employmentTypeUtils";
import { exportToExcelWithExcelJS } from "@/lib/utils/exportExcelExcelJs";
// import { Select } from 'antd';
// const { Option } = Select;
// import { ReloadOutlined } from '@ant-design/icons';
import { PROJECT_STATUS } from '@/lib/enum/projectEnum';
import { useAppStore } from "@/lib/store";

function AllEmployeeList() {
  const [loading, setLoading] = useState(false);
  const [allEmployeeData, setAllEmployeeData] = useState<AllEmployeeData[]>([]);
  const [isAllEmpTableVisible, setIsAllEmpTableVisible] = useState(false);
  const { theme: appTheme } = useTheme();
  const { setCurrentRoute } = useAppStore();

  // const [selectedYear, setSelectedYear] = useState(null);
  // const [selectedMonth, setSelectedMonth] = useState(null);

  // const currentYear = new Date().getFullYear();
  // const currentMonth = new Date().getMonth(); // 0-indexed

  // const years = Array.from({ length: currentYear - 2021 + 1 }, (_, i) => 2021 + i);
  // const months = [
  //   'January', 'February', 'March', 'April', 'May', 'June',
  //   'July', 'August', 'September', 'October', 'November', 'December'
  // ];
  // const [filteredData, setFilteredData] = useState<AllEmployeeData[]>([]);

  // const handleYearChange = (value: any) => {
  //   setSelectedYear(value);
  //   setSelectedMonth(null); // Reset month on year change
  // };

  // const handleMonthChange = (value: any) => {
  //   setSelectedMonth(value);
  // };

  // const handleReset = () => {
  //   setSelectedYear(null);
  //   setSelectedMonth(null);
  //   setFilteredData(allEmployeeData); // restore full data
  // };

  // useEffect(() => {
  //   if (selectedYear !== null && selectedMonth !== null) {
  //     // const result = allEmployeeData.filter(emp => {
  //     //   const date = new Date(emp.prjStartDate);
  //     //   return date.getFullYear() === selectedYear && date.getMonth() === selectedMonth;
  //     // });
  //     // setFilteredData(result);

  //     const startOfMonth = new Date(selectedYear, selectedMonth, 1);
  //     const endOfMonth = new Date(selectedYear, selectedMonth + 1, 0); // last day of the month

  //     const result = allEmployeeData.filter(emp => {
  //       const empStart = new Date(emp.prjStartDate);
  //       const empEnd = new Date(emp.prjEndDate);
  //       console.log("emp data before filter", emp.allocation)
  //       return empStart <= endOfMonth && empEnd >= startOfMonth && emp.allocation && emp.billable === "100%" && emp.unbilledStatus === "Billed";
  //       // (totalBilledAllocation >= employee.employmentPercentage)
  //     });

  //     setFilteredData(result);
  //   } else {
  //     setFilteredData(allEmployeeData); // If not fully selected, show all
  //   }
  // }, [selectedYear, selectedMonth, allEmployeeData]);


  //Format Date for display in ui and excel
  function formatDate(dateInput: any) {
    if (dateInput) {
      const date = new Date(dateInput);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
    else
      return "N/A"
  }

  //redirect on genisys id click
  const handleEmployeeClick = (genisysId: any) => {
    if (genisysId?.length > 0) {
      setCurrentRoute("allocation");
      sessionStorage.setItem("employeeId", genisysId);
    }
  };

  // Fetch the data of all employees
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const allEmployeeData = await getMasterEmpData();
        const projectDetailsData = await getAllProjects();
        let unbilledStatus = "", category = "", employeDetailsToDisplay: any[] = [];

        allEmployeeData.map((emp: any) => (
          // console.log("all employee", emp),

          {

            ...emp,
            projectAssignments: emp.projectAssignments.length ? emp.projectAssignments.map((proj: any) => {

              let projectDetailsForManager = projectDetailsData.filter((prj) => prj.prjCode === proj.prjCode)[0];

              if (emp.billable === true && proj.allocation === "100") {
                unbilledStatus = "Billed"; category = "";
              }
              else if (emp.billable === true && proj.allocation !== "0") {
                unbilledStatus = "Billed"; category = "Partially Billed";
              }
              else if (emp.billable === false && proj.allocation === "0") {
                unbilledStatus = "Blocked"; category = "";
              }
              else {
                unbilledStatus = "Non Billable"; category = "";
              }

              proj = {
                ...proj,
                prjMgr: projectDetailsForManager?.prjMgr,
                unbilledStatus: unbilledStatus,
                category: category,
              }
              let newArrayObject = {
                ...emp,
                projectAssignments: proj
              }
              let flattenedArray = flattenObject(newArrayObject);

              employeDetailsToDisplay.push(flattenedArray);
            }) : employeDetailsToDisplay.push(emp)
          }))

        // for termination views
        // const today = new Date();
        // const currentMonth = today.getMonth();
        // const currentYear = today.getFullYear();
        // const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        // const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 2, 0);

        employeDetailsToDisplay = employeDetailsToDisplay.map((emp) => {
          return (
            {
              genisysId: emp.genisysId,
              displayName: emp.displayName,
              prjRole: getProjectRole(emp.projectAssignments_prjRole),
              prjName: emp.projectAssignments_prjName ? emp.projectAssignments_prjName : "N/A",
              prjMgr: emp.projectAssignments_prjMgr ? emp.projectAssignments_prjMgr : "N/A",
              employmentType: getEmployeeType(emp.employmentType),
              billable: emp.billable ? emp.employmentPercentage + "%" : "0%",
              employmentPercentage: emp.billable ? emp.employmentPercentage + "%" : "0%",
              allocation: emp.projectAssignments_allocation ? emp.projectAssignments_allocation + "%" : "0%",
              unbilledStatus: emp.billable ? emp.projectAssignments_status === PROJECT_STATUS.Billed ? 'Billed' : emp.projectAssignments_status === PROJECT_STATUS.Internal ? "Internal" : emp.projectAssignments_status === PROJECT_STATUS.Blocked ? "Blocked" : (emp.billable && !emp.projectAssignments_Status) ? "Available" : "" : "Non Billable",
              category: emp.projectAssignments_category,
              prjEndDate: formatDate(emp.projectAssignments_endDate),
              prjStartDate: formatDate(emp.projectAssignments_startDate),
              // termination: (new Date(emp.terminationDate) < endOfMonth && new Date(emp.terminationDate) > startOfMonth) ? "Exited" : "NA"
            }
          )
        });
        setAllEmployeeData(employeDetailsToDisplay);
        setIsAllEmpTableVisible(true);
        sessionStorage.setItem("allEmpData", JSON.stringify(employeDetailsToDisplay));

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

  }, []);

  const flattenObject = (input: any) => {
    let result: { [key: string]: any } = {};
    for (const key in input) {
      if (!input.hasOwnProperty(key)) {
        continue;
      }
      if (typeof input[key] === "object" && !Array.isArray(input[key])) {
        var subFlatObject = flattenObject(input[key]);
        for (const subkey in subFlatObject) {
          result[key + "_" + subkey] = subFlatObject[subkey];
        }
      } else {
        result[key] = input[key];
      }
    }
    return result;
  }

  if (loading) {
    return <LoadingSpinner />;
  }
  const empTableColumns = [
    {
      title: "Emp ID",
      dataIndex: "genisysId",
      key: "genisysId",
      width: 100,
      render: (_: string, emp: AllEmployeeData) => (
        <span
          className="cursor-pointer text-blue-600 hover:underline"
          onClick={() => handleEmployeeClick(emp.genisysId)}
        >
          {emp.genisysId}
        </span>)
    },
    {
      title: "Name",
      dataIndex: "displayName",
      key: "displayName",
      width: 130,
      ellipsis: true,
      render: (text: string) => text || "",
    },
    {
      title: "Project Role",
      dataIndex: "prjRole",
      key: "prjRole",
      width: 130,
      ellipsis: true,
      render: (text: string) => text || "",
    },
    {
      title: "Project Name",
      dataIndex: "prjName",
      key: "prjName",
      width: 200,
      render: (text: string) => text || "",
    },
    {
      title: "Project Manager",
      dataIndex: "prjMgr",
      key: "prjMgr",
      width: 150,
      ellipsis: true,
      onHeaderCell: () => ({
        style: { whiteSpace: "nowrap" },
      }),
      render: (text: string) => text || "",
    },
    {
      title: "Employement Type",
      dataIndex: "employmentType",
      key: "employmentType",
      width: 160,
      ellipsis: true,
      onHeaderCell: () => ({
        style: { whiteSpace: "nowrap" },
      }),
      render: (text: string) => text || "",
    },
    {
      title: "Billable",
      dataIndex: "billable",
      key: "billable",
      width: 80,
      render: (text: string) => text || "",
    },
    {
      title: "Allocation",
      dataIndex: "allocation",
      key: "allocation",
      width: 97,
      render: (text: string) => text || "",
    },
    {
      title: "Billed Status",
      dataIndex: "unbilledStatus",
      key: "unbilledStatus",
      width: 130,
      render: (text: string) => text || "",
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      width: 100,
      ellipsis: true,
      render: (text: string) => text || "",
    },
    {
      title: "Start Date",
      dataIndex: "prjStartDate",
      key: "prjStartDate",
      width: 120,
      render: (text: string) => text || "",
    },
    {
      title: "End Date",
      dataIndex: "prjEndDate",
      key: "prjEndDate",
      width: 120,
      render: (text: string) => text || "",
    },
  ];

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
            All Employee
          </div>

          {/* <div style={{ display: 'flex', gap: 20 }}>
            {/* Year Selector */}
          {/*} <Select
              placeholder="Select Year"
              style={{ width: 150 }}
              onChange={handleYearChange}
              value={selectedYear}
            >
              {years.map(year => (
                <Option key={year} value={year}>{year}</Option>
              ))}
            </Select>

            {/* Month Selector */}
          {/*<Select
              placeholder="Select Month"
              style={{ width: 200 }}
              onChange={handleMonthChange}
              value={selectedMonth}
              disabled={!selectedYear}
            >
              {months.map((month, index) => {
                const isDisabled = selectedYear === currentYear && index > currentMonth;
                return (
                  <Option key={month} value={index} disabled={isDisabled}>
                    {month}
                  </Option>
                );
              })}
            </Select>

            <Button icon={<ReloadOutlined />} onClick={handleReset} />
          </div> */}

          <div className="flex justify-end">
            <Button className="text-sm font-medium"
              onClick={() => {
                exportToExcelWithExcelJS(empTableColumns, allEmployeeData, "SD Masterlist")
              }}
            >
              SD Masterlist <FileSpreadsheet className="w-5 h-5 text-green-500" />
            </Button>
          </div>


        </div>

        {isAllEmpTableVisible && (
          <Table
            loading={loading}
            columns={empTableColumns}
            dataSource={allEmployeeData}
            rowKey="_id"
            scroll={{ x: `calc(100vw - 100px)` }}
          />
        )}

      </ConfigProvider>
    </>
  );

}

export default AllEmployeeList