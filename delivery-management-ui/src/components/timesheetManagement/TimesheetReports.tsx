import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectTrigger,
    SelectItem,
    SelectValue,
} from "@/components/ui/select";
import {
    getProjectsFortimesheet,
    getProjectWiseTimesheetReport,
} from "@/lib/api/timesheet-management";
import { Project } from "@/models/timesheet-management";
import { ConfigProvider, DatePicker, theme } from "antd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Info } from "lucide-react";
import dayjs from "dayjs";
import { useTheme } from "../theme/theme-provider";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const { RangePicker } = DatePicker;

export default function TimesheetReports() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
    const [selectedFilter, setSelectedFilter] = useState<string | undefined>();
    const [dateRange, setDateRange] = useState<[string, string] | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState<string>("");
    const { theme: appTheme } = useTheme();
    const { userContext } = useAppStore();

    const filterType = [
        { id: "billed", name: "Billed" },
        { id: "unbilled", name: "Unbilled" },
        { id: "all", name: "All" },
    ];

    const fetchProjects = async () => {
        try {
            let response;
            if (userContext?.role?.toLowerCase() === "pm") {
                response = await getProjectsFortimesheet(null);
            } else {
                response = await getProjectsFortimesheet(null, "all");
            }
            setProjects(response?.projects || []);
        } catch (error) {
            console.error(error);
            setProjects([]);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const disabledDate = (current: dayjs.Dayjs) => {
        return current && current > dayjs().endOf("day");
    };

    const handleDateChange = (dates: any) => {
        if (dates) {
            const [start, end] = dates;

            if (start && end) {
                const diff = end.diff(start, "month", true);
                if (diff > 3) {
                    setError("Maximum allowed range for date selection is 3 months");
                    return;
                }
                setError("")
            }

            setDateRange([
                start ? dayjs(start).format("YYYY-MM-DD") : "",
                end ? dayjs(end).format("YYYY-MM-DD") : "",
            ]);
        } else {
            setDateRange(null);
        }
    };

    const toggleProject = (id: string) => {
        if (id === "all") {
            if (selectedProjects.length === projects.length) {
                setSelectedProjects([]);
            } else {
                setSelectedProjects(projects.map((p) => p.id));
            }
        } else {
            setSelectedProjects((prev) =>
                prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
            );
        }
    };

    const getFilterName = (id?: string) =>
        filterType.find((f) => f.id === id)?.name || "";

    const handleGenerateReport = async () => {
        if (!selectedProjects.length || !selectedFilter || !dateRange) return;

        const payload = {
            projectIds: JSON.stringify(selectedProjects),
            fromDate: dateRange[0],
            toDate: dateRange[1],
            filterType: selectedFilter,
        };

        try {
            const response = await getProjectWiseTimesheetReport(payload);

            const contentType = response.headers["content-type"];
            if (contentType?.includes("application/json")) {
                const text = await response.data.text();
                const data = JSON.parse(text);
                alert(data.message || "Something went wrong");
                return;
            }

            if (
                contentType?.includes(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                )
            ) {
                const blob = new Blob([response.data], { type: contentType });
                const url = window.URL.createObjectURL(blob);

                const disposition = response.headers["content-disposition"];
                let filename = "report.xlsx";
                if (disposition) {
                    const match = disposition.match(/filename="(.+)"/);
                    if (match && match[1]) filename = match[1];
                }

                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            }
        } catch (error: any) {
            console.error("Error generating report:", error);
        } finally {
            setDateRange(null);
            setSelectedProjects([]);
            setSelectedFilter("");
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-muted/30 rounded-xl shadow-md max-w-6xl mx-auto space-y-6">
            <h2 className="text-l font-semibold text-gray-800 dark:text-gray-100 mb-4">
                Project Wise Timesheet Report
            </h2>
            {error && (
                <div className="flex items-center gap-2 text-red-600 font-normal text-sm border border-red-200 dark:border border-red-400 px-4 py-2 rounded-lg">
                    <Info className="text-red-600 w-5 h-5" /> {error}
                </div>
            )}

            {/* Filters Row */}
            <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
                {/* Project Selector */}
                <div className="w-full md:w-64">
                    <Select
                        value={selectedProjects.join(",")}
                        onOpenChange={(open) => {
                            if (!open) setSearchTerm("");
                        }}
                    >
                        <SelectTrigger className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2">
                            <SelectValue placeholder="Select Projects">
                                {selectedProjects.length === 0
                                    ? "Select Projects"
                                    : selectedProjects.length === projects.length
                                        ? "All Projects"
                                        : projects
                                            .filter((p) => selectedProjects.includes(p.id))
                                            .map((p) => p.name)
                                            .join(", ")}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {/* Search input */}
                            <div className="p-2">
                                <Input
                                    type="text"
                                    placeholder="Search Project"
                                    className="w-full p-1 border rounded"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={(e) => e.stopPropagation()}
                                />
                            </div>

                            {/* Options */}
                            <div className="max-h-[200px] overflow-y-auto" style={{ scrollbarColor: appTheme === "dark" ? '#4a4a4a #1a1a1a' : '' }}>
                                {/* All Projects */}
                                <div
                                    className="flex items-center px-2 py-1 cursor-pointer hover:bg-muted/50 rounded-md"
                                    onClick={() => toggleProject("all")}
                                >
                                    <span
                                        className={cn(
                                            "mr-2 h-4 w-4 rounded border flex items-center justify-center",
                                            selectedProjects.length === projects.length
                                                ? "bg-primary text-white border-primary"
                                                : "border-gray-400 dark:border-gray-600"
                                        )}
                                    >
                                        {selectedProjects.length === projects.length && (
                                            <Check className="h-3 w-3" />
                                        )}
                                    </span>
                                    All Projects
                                </div>

                                {/* Individual Projects */}
                                {projects
                                    .filter((p) =>
                                        p.name.toLowerCase().includes(searchTerm.toLowerCase())
                                    )
                                    .map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center px-2 py-1 cursor-pointer hover:bg-muted/50 rounded-md"
                                            onClick={() => toggleProject(p.id)}
                                        >
                                            <span
                                                className={cn(
                                                    "mr-2 h-4 w-4 rounded border flex items-center justify-center",
                                                    selectedProjects.includes(p.id)
                                                        ? "bg-primary text-white border-primary"
                                                        : "border-gray-400 dark:border-gray-600"
                                                )}
                                            >
                                                {selectedProjects.includes(p.id) && (
                                                    <Check className="h-3 w-3" />
                                                )}
                                            </span>
                                            {p.name}
                                        </div>
                                    ))}
                            </div>
                        </SelectContent>
                    </Select>
                </div>

                {/* Date Range */}
                <ConfigProvider
                    theme={{
                        algorithm:
                            appTheme === "dark"
                                ? theme.darkAlgorithm
                                : theme.defaultAlgorithm,
                    }}
                >
                    <RangePicker
                        className="w-full md:w-80 h-10 rounded-lg"
                        onChange={handleDateChange}
                        format="YYYY-MM-DD"
                        disabledDate={disabledDate}
                        value={
                            dateRange
                                ? [
                                    dayjs(dateRange[0], "YYYY-MM-DD"),
                                    dayjs(dateRange[1], "YYYY-MM-DD"),
                                ]
                                : null
                        }
                    />
                </ConfigProvider>

                {/* Filter Type */}
                <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                    <SelectTrigger className="w-full md:w-48 h-10 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2">
                        <SelectValue placeholder="Filter Type">
                            {getFilterName(selectedFilter)}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {filterType.map((el) => (
                            <SelectItem key={el.id} value={el.id}>
                                {el.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Generate Button */}
                <Button
                    className="w-full md:w-auto"
                    disabled={!selectedProjects.length || !selectedFilter || !dateRange}
                    onClick={handleGenerateReport}
                >
                    Generate Report
                </Button>
            </div>
        </div>
    );
}
