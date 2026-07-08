import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { getDashboard } from "@/lib/api/dashboard";

interface TableRow {
  label: string;
  value: number | string;
  color: string;
  rowColor: string;
  dotColor?: string;
}

export function ResourceView() {
  const [dashboardTableData, setDashboardTableData] = useState<any>(null);  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const dashboardData = await getDashboard();
        const currentData = dashboardData.filter(
          (data: any) =>
            data.year === new Date().getFullYear() &&
            data.month === new Date().getMonth() + 1
        )[0];

        setDashboardTableData(currentData);  
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []); 

  if (loading) {
    return <div>Loading...</div>;  
  }

  if (!dashboardTableData) {
    return <div>No data available</div>;
  }

  const rows: TableRow[] = [
    {
      label: 'Total Employee Count',
      value: dashboardTableData.totalEmployeeCount,
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2 dark:bg-blue-900/50 dark:hover:bg-blue-900/70',
      dotColor: 'bg-blue-500 dark:bg-blue-300',
    },
    {
      label: 'Non Billable HC',
      value: dashboardTableData.totalNonBillableEmployeeCount ?? 0,
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2 pl-8 dark:bg-blue-900/50 dark:hover:bg-blue-900/70',
      dotColor: 'bg-blue-500 dark:bg-blue-300',
    },
    {
      label: 'Total Billable HC',
      value: dashboardTableData.totalBillableCount,
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2 pl-8 dark:bg-blue-900/50 dark:hover:bg-blue-900/70',
      dotColor: 'bg-blue-500 dark:bg-blue-300',
    },
    {
      label: 'Billed HC',
      value: dashboardTableData.billedHeadcount,
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2 dark:bg-red-900/50 dark:hover:bg-red-900/70',
      dotColor: 'bg-red-500 dark:bg-red-300',
    },
    {
      label: '100% Billed HC',
      value: dashboardTableData.billed ?? 0,
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2 pl-8 dark:bg-red-900/50 dark:hover:bg-red-900/70',
      dotColor: 'bg-red-500 dark:bg-red-300',
    },
    {
      label: 'Partially Billed HC',
      value: dashboardTableData.partiallyBilled ?? 0,
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2 pl-8 dark:bg-red-900/50 dark:hover:bg-red-900/70',
      dotColor: 'bg-red-500 dark:bg-red-300',
    },
    {
      label: 'Unbilled HC',
      value: dashboardTableData.unbilled,
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 dark:bg-emerald-900/50 dark:hover:bg-emerald-900/70',
      dotColor: 'bg-emerald-500 dark:bg-emerald-300',
    },
    {
      label: 'Blocked',
      value: dashboardTableData.blocked,
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8 dark:bg-emerald-900/50 dark:hover:bg-emerald-900/70',
      dotColor: 'bg-emerald-500 dark:bg-emerald-300',
    },
    {
      label: 'Exit/Resigned',
      value: dashboardTableData.unbilledResignedCount,
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8 dark:bg-emerald-900/50 dark:hover:bg-emerald-900/70',
      dotColor: 'bg-emerald-500 dark:bg-emerald-300',
    },
    {
      label: 'Unassigned/Available',
      value: dashboardTableData.unassigned,
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8 dark:bg-emerald-900/50 dark:hover:bg-emerald-900/70',
      dotColor: 'bg-emerald-500 dark:bg-emerald-300',
    },
    {
      label: 'Internal',
      value: dashboardTableData.internal,
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8 dark:bg-emerald-900/50 dark:hover:bg-emerald-900/70',
      dotColor: 'bg-emerald-500 dark:bg-emerald-300',
    },
  ];

    return (
        <Card className="h-small p-4">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center justify-between space-x-2">
              <span>Resource Overview</span>
              <span className="text-sm font-normal text-muted-foreground">
                {format(new Date(dashboardTableData.year, dashboardTableData.month - 1), 'MMMM yyyy')}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {rows.map((row, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg transition-colors border-b",
                    row.rowColor
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("w-2 h-2 rounded-full", row.dotColor)} />
                    <span className="text-sm font-medium">{row.label}</span>
                  </div>
                  <span className="text-sm font-bold">
                    {typeof row.value === 'number' ? row.value.toLocaleString() : row.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
    );
  }
  