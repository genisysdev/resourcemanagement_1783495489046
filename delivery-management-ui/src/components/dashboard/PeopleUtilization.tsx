import { useEffect, useState } from "react";
import { getDashboard, getPartiallyAvailableEmpData } from "@/lib/api/dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { exportPartiallyAvailableToExcel } from "@/lib/utils/exportPartiallyAvailable";
import { Tooltip } from "antd";
interface TableRow {
  label: string;
  value?: number;
  filterValue?: number;
  color: string;
  rowColor: string;
  onClick?: () => void;
}

export const PeopleUtilization = () => {
  const [loading, setLoading] = useState(false);
  const [dashboardTableData, setDashboardTableData] = useState<any>(null);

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

  const handlePartiallyAvailableClick = async () => {
    try {
      setLoading(true);

      const partiallyAvailable = await getPartiallyAvailableEmpData();

      exportPartiallyAvailableToExcel(partiallyAvailable);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const rows: TableRow[] = [
    {
      label: "People Utilization : Billed",
      value: dashboardTableData?.billedPeopleUtilization ?? 0,
      color: "bg-emerald-500",
      rowColor: "bg-emerald-500/5 hover:bg-emerald-500/10",
    },
    {
      label: "People Utilization : Unbilled",
      value: dashboardTableData?.unbilledPeopleUtilization ?? 0,
      color: "bg-red-500",
      rowColor: "bg-red-500/5 hover:bg-red-500/10",
    },
    {
      label: "Under Utilized Report",
      color: "bg-yellow-500",
      rowColor: "bg-red-500/5 hover:bg-red-500/10",
      onClick: loading ? undefined : handlePartiallyAvailableClick,
    },
  ];

  return (
    <>
      {loading && (
        <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center">
          <LoadingSpinner />
        </div>
      )}
      <div className="mt-4 grid grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <div className="space-y-1 w-full rounded-md">
              {rows.map((row, index) => (
                <div key={index}>
                  <div onClick={row.onClick} className={`flex items-center justify-between p-2 rounded-lg ${row.rowColor} ${row.onClick ? "cursor-pointer" : "cursor-default"}`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${row.color}`} />
                      {row.onClick ? (
                        <Tooltip title="Download under-utilized employees report">
                          <span className="text-sm font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800 cursor-pointer">
                            {row.label}
                          </span>
                        </Tooltip>
                      ) : (
                        <span className="text-sm font-medium">
                          {row.label}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-bold pr-4">{row.value}</span>
                  </div>
                </div>
              ))}

            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
