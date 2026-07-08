import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getDashboard } from "@/lib/api/dashboard";
import { EMP_FILTER_TYPE } from "@/lib/enum/dashboard";
import { EmployeeAllocationFilter } from "./EmployeeAllocationFilter";
import AllEmployeeList from "../employees/AllEmployeeList";

interface TableRow {
  label: string;
  value: number;
  filterValue?: number;
  color: string;
  rowColor: string;
  subRows?: TableRow[];
  onClick?: () => void;
}

export const EmployeeCount = () => {
  const [dashboardTableData, setDashboardTableData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<number | null>(null);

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

  const toggleSection = (section: string, filter?: number | null) => {
    setOpenSections(prevState => {
      const newState = new Set(prevState);

      if (section === "Total Billable") {

        if (newState.has("Total Non Billable"))
          newState.delete("Total Non Billable");
        if (newState.has("Unbilled"))
          newState.delete("Unbilled")
        if (newState.has("Billed"))
          newState.delete("Billed")

        setFilterType(null);

      }

      if (section === "Total Non Billable" && filter) {

        if (newState.has("Total Billable")) {
          newState.clear();
          setFilterType(null);
        }
        if (filter !== filterType)
          setFilterType(filter)
        else
          setFilterType(null)

      }

      if (section === "Billed") {
        newState.delete("Unbilled");
        setFilterType(null)
      }
      if (section === "Unbilled")
        newState.delete("Billed")

      if (newState.has(section) && (filter === filterType || !filter))
        newState.delete(section)
      else
        newState.add(section)

      return newState;
    });
  };

  const handleRowClick = (filter: number) => {
    if (filter == filterType && openSections.size > 1)
      setFilterType(null)
    else
      setFilterType(filter);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!dashboardTableData) {
    return <div>No data available</div>;
  }

  const rows: TableRow[] = [
    {
      label: 'Total Billable',
      value: dashboardTableData.totalBillableCount,
      color: 'bg-purple-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10',
      subRows: [
        {
          label: 'Billed',
          value: dashboardTableData.billedHeadcount ?? 0,
          color: 'bg-red-500',
          rowColor: 'bg-red-500/5 hover:bg-red-500/10',
          subRows: [
            {
              label: '100% Billed',
              value: dashboardTableData.billed ?? 0,
              filterValue: EMP_FILTER_TYPE.FullyBilled,
              color: 'bg-red-500',
              rowColor: 'bg-red-500/5 hover:bg-red-500/10 pl-6',
              onClick: dashboardTableData.billed ? () => handleRowClick(EMP_FILTER_TYPE.FullyBilled) : undefined,
            },
            {
              label: 'Partially Billed',
              value: dashboardTableData.partiallyBilled ?? 0,
              filterValue: EMP_FILTER_TYPE.PartiallyBilled,
              color: 'bg-red-500',
              rowColor: 'bg-red-500/5 hover:bg-red-500/10 pl-6',
              onClick: dashboardTableData.partiallyBilled ? () => handleRowClick(EMP_FILTER_TYPE.PartiallyBilled) : undefined,
            }
          ]
        },
        {
          label: 'Unbilled',
          value: dashboardTableData.unbilled ?? 0,
          filterValue: EMP_FILTER_TYPE.Unbilled,
          color: 'bg-emerald-500',
          rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10',
          onClick: () => {
            handleRowClick(EMP_FILTER_TYPE.Unbilled);
            toggleSection('Unbilled', EMP_FILTER_TYPE.Unbilled);
          },
          subRows: [
            {
              label: 'Unassigned/Available',
              value: dashboardTableData.unassigned ?? 0,
              filterValue: EMP_FILTER_TYPE.Unassigned,
              color: 'bg-emerald-500',
              rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 pl-6',
              onClick: dashboardTableData.unassigned ? () => handleRowClick(EMP_FILTER_TYPE.Unassigned) : undefined,
            },
            {
              label: 'Exit/Resigned ',
              value: dashboardTableData.unbilledResignedCount ?? 0,
              filterValue: EMP_FILTER_TYPE.UnbilledResigned,
              color: 'bg-emerald-500',
              rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 pl-6',
              onClick: dashboardTableData.unbilledResignedCount ? () => handleRowClick(EMP_FILTER_TYPE.UnbilledResigned) : undefined,
            },
            {
              label: 'Internal',
              value: dashboardTableData.internal ?? 0,
              filterValue: EMP_FILTER_TYPE.Internal,
              color: 'bg-emerald-500',
              rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 pl-6',
              onClick: dashboardTableData.internal ? () => handleRowClick(EMP_FILTER_TYPE.Internal) : undefined,
            },
            {
              label: 'Blocked',
              value: dashboardTableData.blocked ?? 0,
              filterValue: EMP_FILTER_TYPE.Blocked,
              color: 'bg-emerald-500',
              rowColor: 'bg-emerald-500/5 hover:bg-emerald-500/10 pl-6',
              onClick: dashboardTableData.blocked ? () => handleRowClick(EMP_FILTER_TYPE.Blocked) : undefined,
            }
          ]
        }
      ]
    },
    {
      label: 'Total Non Billable',
      value: dashboardTableData.totalNonBillableEmployeeCount ?? 0,
      filterValue: EMP_FILTER_TYPE.NonBillable,
      color: 'bg-purple-500',
      rowColor: 'bg-blue-500/5 hover:bg-blue-500/10',
      onClick: dashboardTableData.totalNonBillableEmployeeCount ? () => toggleSection('Total Non Billable', EMP_FILTER_TYPE.NonBillable) : undefined,
    }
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

                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer ${row.rowColor} ${filterType === row.filterValue ? 'border rounded-xs pr-4 p-1 rounded font-medium  dark:text-black  bg-gradient-to-r from-blue-300 to-blue-400 bg-white shadow-lg rounded-lg' : ''} `}

                    onClick={() => row.onClick ? row.onClick() : toggleSection(row.label)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${row.color}`} />
                      <span className="text-sm font-medium">{row.label}</span>
                    </div>
                    <span className="text-sm font-bold pr-4">{row.value}</span>
                  </div>

                  {openSections.has(row.label) && row.subRows && (
                    <div className="space-y-1">
                      {row.label === 'Total Billable' && (
                        <div className="flex justify-between space-x-4">
                          {row.subRows.map((subRow, subIndex) => (
                            <div key={subIndex} className="flex-1">
                              <div

                                className={`flex items-center justify-between p-2 mb-1 mt-1 pl-4 rounded-lg cursor-pointer ${subRow.rowColor} ${filterType === subRow.filterValue ? 'border rounded-xs pr-4 p-1 rounded font-medium  dark:text-black  bg-gradient-to-r from-blue-300 to-blue-400 bg-white shadow-lg rounded-lg p-2' : ''}`}

                                onClick={() => subRow.onClick ? subRow.onClick() : toggleSection(subRow.label)}
                              >
                                <span className="text-sm font-medium">{subRow.label}</span>
                                <span className="text-sm font-bold pr-4">{subRow.value}</span>
                              </div>

                              {openSections.has(subRow.label) && subRow.subRows && (
                                <div className="space-y-1">
                                  {subRow.subRows.map((subSubRow, subSubIndex) => (
                                    <div
                                      key={subSubIndex}

                                      className={`flex justify-between p-2 pl-6 rounded-lg cursor-pointer ${subSubRow.rowColor} ${filterType === subSubRow.filterValue ? 'border rounded-xs  p-1 rounded font-medium  dark:text-black  bg-gradient-to-r from-blue-300 to-blue-400 bg-white shadow-lg rounded-lg p-2' : ''}`}

                                      onClick={() => subSubRow.onClick ? subSubRow.onClick() : undefined}
                                    >
                                      <span className="text-sm font-medium">{subSubRow.label}</span>
                                      <span className="text-sm font-bold pr-4">{subSubRow.value}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        {!filterType && <AllEmployeeList />}
      </div>

      <div>
        {filterType && <EmployeeAllocationFilter filterBy={filterType} />}
      </div>
    </>
  );
};
