import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Dashboard } from "@/models/dashboard";

interface DashboardTableProps {
  dashboardTableData: Dashboard;
}

interface TableRow {
  label: string;
  value: number | string;
  color: string;
  rowColor: string;
  dotColor?: string;
}

export function DashboardTable({ dashboardTableData }: Readonly<DashboardTableProps>) {
  const rows: TableRow[] = [
    { 
      label: 'Total Employee Count', 
      value: dashboardTableData.totalEmployeeCount, 
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2',
      dotColor: 'bg-blue-500'
    },
    { 
      label: 'Non Billable HC', 
      value: dashboardTableData.totalNonBillableEmployeeCount ?? 0, 
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2 pl-8',
    },
    { 
      label: 'Total Billable HC', 
      value: dashboardTableData.totalBillableCount, 
      color: 'bg-blue-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10 p-2 pl-8',
    },
    { 
      label: 'Billed HC', 
      value: dashboardTableData.billedHeadcount, 
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2',
      dotColor: 'bg-red-500'
    },
    { 
      label: '100% Billed HC', 
      value: dashboardTableData.billed ?? 0, 
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2 pl-8',
    },
    { 
      label: 'Partially Billed HC', 
      value: dashboardTableData.partiallyBilled ?? 0, 
      color: 'bg-red-500',
      rowColor: 'bg-red-500/5 hover:bg-red-500/10 p-2 pl-8',
    },
    { 
      label: 'Talent Pool HC', 
      value: dashboardTableData.bench, 
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2',
      dotColor: 'bg-emerald-500'
    },
    { 
      label: 'Blocked', 
      value: dashboardTableData.blocked, 
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8',
    },
    { 
      label: 'Exit/Resigned', 
      value: 0, 
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8',
    },
    { 
      label: 'Available', 
      value: dashboardTableData.unassigned, 
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8',
    },
    { 
      label: 'Practice', 
      value: dashboardTableData.practice, 
      color: 'bg-emerald-500',
      rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 p-2 pl-8',
    },
    { 
      label: 'Total Billed FTE', 
      value: dashboardTableData.totalBilledFTE, 
      color: 'bg-violet-500',
      rowColor: 'bg-violet-500/5 hover:bg-violet-500/10 p-2',
      dotColor: 'bg-violet-500'
    }
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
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
                "flex items-center justify-between p-2.5 rounded-lg transition-colors",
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
