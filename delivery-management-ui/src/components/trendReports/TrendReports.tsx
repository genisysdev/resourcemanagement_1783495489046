import {
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
} from "recharts";
import { useEffect, useState } from "react";
import { getTrendReports } from "@/lib/api/trend-report";
import { MONTHS } from "../../lib/enum/capacityEnum";
import "./TrendReports.css";
import { TrendReport } from "@/models/trend-report";

const preprocessData = (data: TrendReport[]) => {
  return data
    .map((item) => {
      const monthIndex = Number(item.month) - 1;
      const monthName = Object.keys(MONTHS)[monthIndex];
      const shortMonthName = monthName ? monthName.substring(0, 3) : "";

      const shortYear = String(item.year).slice(-2);

      return {
        ...item,
        formattedMonth: `${shortMonthName} ${shortYear}'`,
        totalBilledAndPartiallyBilled: item.billed + item.partiallyBilled,
        billedAllocation: parseFloat(item.billedAllocation.toFixed(2)),
      };
    })
    .sort((a, b) => {
      const dateA = new Date(Number(a.year), Number(a.month) - 1);
      const dateB = new Date(Number(b.year), Number(b.month) - 1);
      return dateA.getTime() - dateB.getTime();
    });
};

const filterLastSixMonths = (data: TrendReport[]) => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  return data.filter((item) => {
    const itemMonth = Number(item.month);
    const itemYear = Number(item.year);

    const monthDifference =
      (currentYear - itemYear) * 12 + (currentMonth - itemMonth);
    return monthDifference >= 0 && monthDifference <= 5;
  });
};

const TrendReports = () => {
  const [trendReportData, setTrendReportData] = useState<TrendReport[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getTrendReports();
        const filteredData = filterLastSixMonths(data);
        setTrendReportData(preprocessData(filteredData) as TrendReport[]);
      } catch (error) {
        console.error("Error fetching trend reports:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <div className="trend-reports-container">
        <div className="chart">
          <div>
            <span>
              <h2 className="chart_heading">Total Employee Count</h2>
            </span>
          </div>
          <div>
            <LineChart
              width={450}
              height={300}
              data={trendReportData}
              margin={{ right: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="formattedMonth"
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis />
              <Tooltip />
              <Line
                dataKey="totalEmployeeCount"
                fill="#ff9800"
                stroke="#8884d8"
              >
                <LabelList dataKey="totalEmployeeCount" position="bottom" />
              </Line>
            </LineChart>
          </div>
        </div>
        <div className="chart">
          <div>
            <span>
              <h2 className="chart_heading">
                Billed Headcount + Partially Billed
              </h2>
            </span>
          </div>
          <div>
            <BarChart width={450} height={300} data={trendReportData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="formattedMonth"
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="totalBilledAndPartiallyBilled"
                fill="#82ca9d"
                barSize={20}
              >
                <LabelList
                  dataKey="totalBilledAndPartiallyBilled"
                  fill="#fffff"
                  position="middle"
                />
              </Bar>
            </BarChart>
          </div>
        </div>
      </div>
      <div className="trend-reports-container">
        <div className="chart">
          <div>
            <h2 className="chart_heading">Billed Allocation</h2>
          </div>
          <div>
            <BarChart width={450} height={300} data={trendReportData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="formattedMonth"
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="billedAllocation" fill="#ff9800" barSize={20}>
                <LabelList
                  dataKey="billedAllocation"
                  fill="#fffff"
                  position="middle"
                />
              </Bar>
            </BarChart>
          </div>
        </div>
      </div>
    </>
  );
};

export default TrendReports;
