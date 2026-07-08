import { useEffect, useState } from "react";
import { getDashboard } from "@/lib/api/dashboard"; 
import { Card, CardContent } from "@/components/ui/card";
import { EmployeeAllocationFilter } from "./EmployeeAllocationFilter"; 
import { EMP_FILTER_TYPE } from "@/lib/enum/dashboard";

interface TableRow {
  label: string;
  value: number;
  filterValue?: number;
  color: string;
  rowColor: string;
  onClick?: () => void;
}

export const ExitResignedEmployees = () => {
  const [_, setLoading] = useState(false);
  const [dashboardTableData, setDashboardTableData] = useState<any>(null);
  const [, setOpenSections] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<number | null>(null);


  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const dashboardData = await getDashboard();
        const currentData = dashboardData.find(
          (data: any) =>
            data.year === new Date().getFullYear() &&
            data.month === new Date().getMonth() + 1
        );

        setDashboardTableData(currentData || {});
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const toggleSection = (section: string) => {
    setOpenSections((prevState) => {
      const newState = new Set(prevState);

      newState.has(section) ? newState.delete(section) : newState.add(section);
      return newState;
    });
  };

  const handleRowClick = (filter: number) => {
    setFilterType(filter);
  };

  const rows: TableRow[] = [
    {
      label: "Exit/Resigned : Billed",
      value: dashboardTableData?.billedResignedCount ?? 0,
      color: "bg-emerald-500",
      rowColor: "bg-emerald-500/5 hover:bg-emerald-500/10",
      filterValue: EMP_FILTER_TYPE.BilledResigned,
      onClick: dashboardTableData?.billedResignedCount
        ? () => handleRowClick(EMP_FILTER_TYPE.BilledResigned)
        : undefined,
    },
    {
      label: "Exit/Resigned : Unbilled",
      value: dashboardTableData?.unbilledResignedCount ?? 0,
      color: "bg-red-500",
      rowColor: "bg-red-500/5 hover:bg-red-500/10",
      filterValue: EMP_FILTER_TYPE.UnbilledResigned,
      onClick: dashboardTableData?.unbilledResignedCount
        ? () => handleRowClick(EMP_FILTER_TYPE.UnbilledResigned)
        : undefined,
    },
  ];

  return (
    <>
        <div className="mt-4 grid grid-cols-2">
            <Card>
            <CardContent className="p-4">
                <div className="space-y-1 w-full rounded-md">
                {rows.map((row, index) => (
                    <div key={index}>
                    <div
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer ${row.rowColor} ${

                        filterType === row.filterValue ? "border rounded-xs p-1 rounded font-medium  dark:text-black  bg-gradient-to-r from-blue-300 to-blue-400 bg-white shadow-lg rounded-lg p-2" : ""

                        }`}
                        onClick={() =>
                        row.onClick ? row.onClick() : toggleSection(row.label)
                        }
                    >
                        <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${row.color}`} />
                        <span className="text-sm font-medium">{row.label}</span>
                        </div>
                        <span className="text-sm font-bold pr-4">{row.value}</span>
                    </div>
                    </div>
                ))}
                </div>
            </CardContent>
            </Card>
        </div>

        <div>

            {filterType && <EmployeeAllocationFilter filterBy={filterType} />}
        </div>

    </>
  );
};


