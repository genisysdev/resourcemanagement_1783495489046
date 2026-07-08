import { useEffect, useState, lazy, Suspense } from 'react';
import { DashboardTile } from '../dashboard/DashboardTile';
import { CircleAlert, AlertTriangle, CheckCircle, Minus, Plus, LayoutGrid } from 'lucide-react';
import { getWeeklyUpdate } from '@/lib/api/WeeklyUpdates';
import { getProjects } from '@/lib/api/projects';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { useAppStore } from '@/lib/store';
import { ApexOptions } from 'apexcharts';
import { useTheme } from '../theme/theme-provider';
import { Switch } from 'antd';

const ReactApexChart = lazy(() => import('react-apexcharts'));

interface ProjectUpdate {
  _id: string;
  prjCode: string;
  rag: number;
  overview: string;
  currentStatus: string;
  keyTarget: string;
  keyAcheivements: string;
  issues: string;
  nextMileStone: string;
  weekStartDate: string;
  weekEndDate: string;
  isDeleted: boolean;
  prjWkUpdateId: string;
  createdAt: string;
  updatedAt: string;
}

type ProjectStatus = 'On Track' | 'At Risk' | 'Off Track' | 'All';

export const ProjectManagementDashboard = () => {
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus | null>(null);
  const [weeklyData, setWeeklyData] = useState<ProjectUpdate[]>([]);
  const [projectNameMap, setProjectNameMap] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'list' | 'heatmap'>('heatmap');
  const { setCurrentRoute } = useAppStore();
  const { theme } = useTheme();
  const [activeProject, setActiveProject] = useState<boolean>(true);

  // Restore previous tile state only when navigating back
  useEffect(() => {
    const savedStatus = sessionStorage.getItem('selectedStatus') as ProjectStatus;
    if (savedStatus) {
      setSelectedStatus(savedStatus);
      setViewMode(savedStatus === 'All' ? 'heatmap' : 'list');
    }
  }, []);

  const StatusCheck = (value: number): string => {
    if (value === 1) return 'On Track';
    if (value === 2) return 'At Risk';
    if (value === 3) return 'Off Track';
    return '';
  };

  useEffect(() => {
    const isDark = theme === "dark";
    const styleContent = `
      html::-webkit-scrollbar { width: 12px; }
      html::-webkit-scrollbar-track { background: ${isDark ? '#1a1a1a' : '#f1f1f1'}; }
      html::-webkit-scrollbar-thumb { background: ${isDark ? '#4a4a4a' : '#c1c1c1'}; border-radius: 6px; }
      html::-webkit-scrollbar-thumb:hover { background: ${isDark ? '#5a5a5a' : '#a8a8a8'}; }
      html { scrollbar-width: thin; scrollbar-color: ${isDark ? '#4a4a4a #1a1a1a' : '#c1c1c1 #f1f1f1'}; }
    `;
    const style = document.createElement('style');
    style.id = 'page-scrollbar-styles';
    style.textContent = styleContent;
    document.getElementById('page-scrollbar-styles')?.remove();
    document.head.appendChild(style);
    return () => style.remove();
  }, [theme]);

  const loadWeeklyData = async () => {
    setIsLoading(true);
    try {
      const projects = await getProjects();
      const currentDate = new Date();
      const visibleProjects = activeProject
        ? projects.filter((project: any) => new Date(project.prjCloseDt) > currentDate)
        : projects;

      const allUpdates = await Promise.all(
        visibleProjects.map((project) => getWeeklyUpdate(project.prjCode))
      );

      const filteredWeeklyData: ProjectUpdate[] = allUpdates.flat();
      const latestUpdates: Record<string, ProjectUpdate> = {};

      filteredWeeklyData.forEach((entry) => {
        const prjCode = entry.prjCode;
        const weekEndDate = new Date(entry.weekEndDate);
        if (!latestUpdates[prjCode] || new Date(latestUpdates[prjCode].weekEndDate) < weekEndDate) {
          latestUpdates[prjCode] = entry;
        }
      });

      const nameMap: Record<string, string> = {};
      filteredWeeklyData.forEach((item) => {
        const project = visibleProjects.find((prj) => prj.prjCode === item.prjCode);
        nameMap[item.prjCode] = project?.prjName || '';
      });

      setProjectNameMap(nameMap);
      setWeeklyData(Object.values(latestUpdates));
    } catch (error) {
      console.error('Error loading weekly data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWeeklyData();
  }, [activeProject]);

  const statusData: Record<ProjectStatus, { icon: any; bgClassName: string; iconClassName: string; }> = {
    'All': { icon: LayoutGrid, bgClassName: 'bg-gradient-to-br from-blue-500 to-blue-600', iconClassName: 'text-blue-100' },
    'On Track': { icon: CheckCircle, bgClassName: 'bg-gradient-to-br from-green-500 to-green-600', iconClassName: 'text-green-100' },
    'At Risk': { icon: AlertTriangle, bgClassName: 'bg-gradient-to-br from-orange-400 to-orange-600', iconClassName: 'text-orange-100' },
    'Off Track': { icon: CircleAlert, bgClassName: 'bg-gradient-to-br from-red-500 to-red-600', iconClassName: 'text-red-100' },
  };

  const handleFilterClick = (status: ProjectStatus) => {
    const nextStatus = status === selectedStatus ? null : status;
    setSelectedStatus(nextStatus);
    sessionStorage.setItem('selectedStatus', nextStatus || '');
    setViewMode(nextStatus === 'All' ? 'heatmap' : 'list');
  };

  const filteredProjects =
    selectedStatus && selectedStatus !== 'All'
      ? weeklyData.filter((p) => StatusCheck(p.rag) === selectedStatus)
      : selectedStatus === 'All'
        ? weeklyData
        : [];

  const handleNavigate = (projectName: string) => {
    sessionStorage.setItem('dashboardRoutePrj', projectName);
    sessionStorage.setItem('loadPrevWeekOnStart', 'true');
    setCurrentRoute('projectWeeklyUpdates');
  };

  const getColorFromRag = (rag: number) => {
    switch (rag) {
      case 1: return 10;
      case 2: return 30;
      case 3: return 50;
      default: return 0;
    }
  };

  const truncate = (name: string, len = 10) =>
    name.length > len ? `${name.slice(0, len)}…` : name;

  const renderHeatMap = () => {
    const filtered = weeklyData.filter((p) => [1, 2, 3].includes(p.rag));
    const CELL_W = 120.25, CELL_H = 60;
    const containerW = document.getElementById('heatmap-wrapper')?.clientWidth ?? (window.innerWidth * 0.75);
    const cols = filtered.length <= 8 ? filtered.length : Math.max(1, Math.floor(containerW / CELL_W));
    const rows = Math.ceil(filtered.length / cols);
    const groupedRows = [];

    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      const start = rowIndex * cols;
      const rowProjects = filtered.slice(start, start + cols);
      groupedRows.unshift({
        name: `Row ${rows - rowIndex}`,
        data: rowProjects.map((proj) => ({
          x: '',
          y: getColorFromRag(proj.rag),
          projectName: projectNameMap[proj.prjCode] || proj.prjCode,
        })),
      });
    }

    const AXIS_GUTTER = 30;
    const plotW = cols < 3 ? (3 * CELL_W) : (cols * CELL_W);
    const plotH = rows < 2 ? (rows * CELL_H + AXIS_GUTTER + 20) : rows < 3 ? (rows * CELL_H + AXIS_GUTTER) : rows * CELL_H;
    const isDark = theme === 'dark';

    const chartOptions: ApexOptions = {
      chart: {
        type: 'heatmap',
        height: 400,
        toolbar: { show: false },
        offsetY: -10,
        events: {
          dataPointSelection: (_e, _ctx, cfg) => {
            const d = cfg.w.config.series[cfg.seriesIndex].data[cfg.dataPointIndex];
            handleNavigate(d.projectName);
          },
        },
      },
      grid: { show: true, borderColor: 'transparent', strokeDashArray: 0 },
      stroke: { show: true, width: 0.3, colors: ['#ffffff'] },
      plotOptions: {
        heatmap: {
          shadeIntensity: 0.5,
          useFillColorAsStroke: false,
          colorScale: {
            ranges: [
              { from: 0, to: 15, name: 'On Track', color: '#228B22' },
              { from: 16, to: 35, name: 'At Risk', color: '#FF5C00' },
              { from: 36, to: 60, name: 'Off Track', color: '#FF0000' },
            ],
          },
          radius: 0,
        },
      },
      xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false }, crosshairs: { show: false } },
      yaxis: { reversed: false, labels: { show: false } },
      dataLabels: {
        enabled: true,
        formatter: (_val, { seriesIndex, dataPointIndex, w }) => truncate(w.config.series[seriesIndex].data[dataPointIndex].projectName),
        style: { fontSize: '11px', fontFamily: 'Inter, sans-serif', fontWeight: 500, colors: ['#ffffff'] },
      },
      tooltip: {
        custom: ({ seriesIndex, dataPointIndex, w }) => {
          const point = w.config.series[seriesIndex].data[dataPointIndex];
          return `<div style="padding:6px;font-size:13px;border-radius:4px;background:${isDark ? '#000' : '#fff'};color:${isDark ? '#fff' : '#000'}">${point.projectName}</div>`;
        },
      },
      legend: { show: true, showForSingleSeries: true, position: 'top', offsetY: -14, fontSize: '13px', labels: { colors: isDark ? '#ffffff' : undefined } },
    };

    return (
      <div id="heatmap-wrapper" className="mt-4 w-full">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-screen">
            <LoadingSpinner />
          </div>}>
          <ReactApexChart
            options={chartOptions}
            series={groupedRows}
            type="heatmap"
            height={plotH}
            width={plotW}
          />
        </Suspense>
      </div>
    );
  };

  if (isLoading) return <div className="flex justify-center py-10"><LoadingSpinner /></div>;

  const onChangeSwitch = (checked: boolean) => setActiveProject(checked);

  return (
    <div className="px-4 font-sans bg-gray-50 space-y-6 dark:bg-zinc-950">
      <h1 className="text-xl font-bold text-gray-800 mb-4 dark:text-white">🎯 Project Management Dashboard</h1>

      <div className="grid sm:grid-cols-1 md:grid-cols-4 gap-4">
        {(Object.keys(statusData) as ProjectStatus[]).map((status, index) => (
          <div className="relative" key={status}>
            {index === 0 && (
              <div className="absolute top-3 right-2 z-10">
                <div className="flex items-center bg-white rounded-full px-1 py-1 shadow-sm gap-1 dark:bg-muted/100 dark:text-foreground">
                  <h6 className="text-xs font-semibold">All</h6>
                  <Switch checked={activeProject} onChange={onChangeSwitch} />
                  <h6 className="text-xs font-semibold">Active</h6>
                </div>
              </div>
            )}
            <DashboardTile
              key={status}
              icon={statusData[status].icon}
              title={status}
              value={
                status === 'All'
                  ? weeklyData.length
                  : weeklyData.filter((p) => StatusCheck(p.rag) === status).length
              }
              iconClassName={statusData[status].iconClassName}
              bgClassName={statusData[status].bgClassName}
              isClickable
              onClick={() => handleFilterClick(status)}
              extraIcon={selectedStatus === status ? Minus : Plus}
            />
          </div>
        ))}
      </div>

      {selectedStatus && (
        <div className="rounded-xl p-2 w-full">
          {selectedStatus === 'All' && (
            <div className="flex justify-end gap-4 mb-4">
              <button
                onClick={() => setViewMode('heatmap')}
                className={`text-sm px-3 py-1 rounded ${viewMode === 'heatmap' ? 'bg-blue-500' : 'bg-gray-200'}`}
              >📊</button>
              <button
                onClick={() => setViewMode('list')}
                className={`text-xs px-2 py-0.5 rounded ${viewMode === 'list' ? 'bg-blue-500' : 'bg-gray-200'}`}
              >List</button>
            </div>
          )}

          {selectedStatus === 'All' && viewMode === 'heatmap'
            ? renderHeatMap()
            : filteredProjects.length > 0
              ? (
                <ul className="space-y-1 w-full">
                  {filteredProjects.map((project) => (
                    <li key={project._id} className="flex justify-between items-center border-b pb-2 w-full">
                      <span className="text-lg font-medium text-gray-800 flex items-center gap-2">
                        <span
                          onClick={() => handleNavigate(projectNameMap[project.prjCode] || project.prjCode)}
                          className="hover:underline text-blue-600 cursor-pointer"
                        >
                          {projectNameMap[project.prjCode] || project.prjCode}
                        </span>
                        <span className="text-sm text-gray-600 bg-gray-200 px-2 py-0.5 rounded">
                          {project.prjCode}
                        </span>
                      </span>
                      <span className={`text-white text-sm px-3 py-1 rounded-full ${StatusCheck(project.rag) === 'Off Track' ? 'bg-red-500' : StatusCheck(project.rag) === 'At Risk' ? 'bg-orange-500' : 'bg-green-500'}`}>
                        {StatusCheck(project.rag)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-gray-500">No projects found for this status.</p>
          }
        </div>
      )}
    </div>
  );
};
