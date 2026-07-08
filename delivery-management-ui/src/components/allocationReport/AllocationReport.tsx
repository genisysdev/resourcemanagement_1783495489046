import { useEffect, useState } from 'react';
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css';
import { gantt } from 'dhtmlx-gantt';
import './AllocationReport.css';
import { Button } from '@/components/ui/button';
import { AllocationReports } from '@/models/allocation-report';
import { getAllocation } from '@/lib/api/projectAllocation';
import { Allocation } from '@/models/allocation';
import { getProjectRole } from '@/lib/utils/projectUtils';
import {useTheme } from "@/components/theme/theme-provider";

const getColorForAllocation = (allocation: number) => {
  const baseHex = "#7ad7f0"; // Light blue

  const hexToHSL = (hex: string): [number, number, number] => {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  };

  const hslToRgbString = (h: number, s: number, l: number): string => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return `rgb(${Math.round(f(0) * 255)}, ${Math.round(f(8) * 255)}, ${Math.round(f(4) * 255)})`;
  };
  
  const [h, s, baseL] = hexToHSL(baseHex);

  let lightnessOffset = 0;
  if (allocation >= 0 && allocation <= 25) {
    lightnessOffset = 20;
  } else if (allocation <= 50) {
    lightnessOffset = 10;
  } else if (allocation <= 75) {
    lightnessOffset = 0;
  } else if (allocation <= 100) {
    lightnessOffset = -10;
  }

  const finalLightness = Math.max(10, Math.min(100, baseL + lightnessOffset));
  return hslToRgbString(h, s, finalLightness);
};

const AllocationReport = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [allocationReports, setAllocationReports] = useState<AllocationReports[]>([]);

  const { theme: appTheme } = useTheme();
   useEffect(() => {
  const isDark = appTheme === "dark";
  const styleContent = `
    html::-webkit-scrollbar {
      width: 12px;
    }
    html::-webkit-scrollbar-track {
      background: ${isDark ? '#1a1a1a' : '#f1f1f1'};
    }
    html::-webkit-scrollbar-thumb {
      background: ${isDark ? '#4a4a4a' : '#c1c1c1'};
      border-radius: 6px;
    }
    html::-webkit-scrollbar-thumb:hover {
      background: ${isDark ? '#5a5a5a' : '#a8a8a8'};
    }
    html {
      scrollbar-width: thin;
      scrollbar-color: ${isDark ? '#4a4a4a #1a1a1a' : '#c1c1c1 #f1f1f1'};
    }
  `;
  const style = document.createElement('style');
  style.id = 'page-scrollbar-styles';
  style.textContent = styleContent;

  document.getElementById('page-scrollbar-styles')?.remove();
  document.head.appendChild(style);
  return () => style.remove();
}, [appTheme]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allocations = await getAllocation();
        const allocationReportRecords: Record<string, Allocation[]> = allocations.reduce((acc: Record<string, Allocation[]>, allocation) => {
          if (!acc[allocation.genisysId]) {
            acc[allocation.genisysId] = [];
          }
          acc[allocation.genisysId].push({
            ...allocation,
            startDate: new Date(allocation.startDate),
            endDate: new Date(allocation.endDate),
          });
          return acc;
        }, {});

        const allocationReports = Object.values(allocationReportRecords).flatMap((allocations: Allocation[]) => {
          return allocations.map((allocation: Allocation, index: number) => ({
            id: allocation.prjCode + '-' + allocation.genisysId + '-' + index,
            employeeName: index === 0 ? allocation.displayName : '',
            projectName: allocation.prjName,
            start_date: new Date(allocation.startDate),
            end_date:new Date(allocation.endDate),
            allocationPercentage: parseInt(allocation.allocation),
            color: getColorForAllocation(parseInt(allocation.allocation)),
            role: getProjectRole(allocation.prjRole),
          }));
        });

        setAllocationReports(allocationReports);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [currentYear]);

  useEffect(() => {
    gantt.config.columns = [
      { name: "employeeName", label: "Employees", width: 200, tree: true },
    ];

    gantt.config.scale_unit = "month";
    gantt.config.date_scale = "%M";
    gantt.config.subscales = [];

    gantt.config.fit_tasks = true;
    gantt.config.grid_width = 200;
    gantt.config.readonly = true;

    gantt.templates.task_text = (_, __, report) => {
      return `<span class="reports-text">${report.projectName} - ${report.allocationPercentage}%</span>`;
    };

    gantt.templates.task_row_class = (_, __, report) => {
      return report.color;
    };

    gantt.plugins({ tooltip: true });
    gantt.config.date_format = "%Y-%m-%d"; 
    gantt.templates.tooltip_text = (_, __, report) => {
      return `
        <div class="tooltip-content">
          <strong>Project Name:</strong> ${report.projectName}<br />
          <strong>Start Date:</strong>  ${gantt.date.date_to_str("%M %j, %Y")(report.start_date)}<br />
          <strong>End Date:</strong> ${gantt.date.date_to_str("%M %j, %Y")(report.end_date)}<br />
          <strong>Allocation:</strong> ${report.allocationPercentage}%<br />
           <strong>Role:</strong> ${report.role}<br />
        </div>`;
    };

    gantt.init("gantt_here");
    gantt.clearAll();

    gantt.parse({ data: allocationReports, links: [] });

    gantt.config.start_date = new Date(currentYear, 0, 1);
    gantt.config.end_date = new Date(currentYear, 11, 31);
    gantt.render();

    const hideTooltip = (event: MouseEvent) => {
      const ganttContainer = document.getElementById("gantt_here");
      if (ganttContainer && !ganttContainer.contains(event.target as Node)) {
        const tooltip = document.querySelector(".gantt_tooltip");
        if (tooltip) {
          tooltip.remove();
        }
      }
    };

    document.addEventListener("mousemove", hideTooltip);

    return () => {
      document.removeEventListener("mousemove", hideTooltip);
    };
  }, [allocationReports, currentYear]);

  const handlePreviousYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const handleNextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  return (
    <div>
      <div className="header">
        <Button className="nav-button" onClick={handlePreviousYear}>Previous Year</Button>
        <span className="year-display">{currentYear}</span>
        <Button className="nav-button" onClick={handleNextYear}>Next Year</Button>
      </div>
      <div id="gantt_here" className="gantt-container"></div>
    </div>
  );
};

export default AllocationReport;