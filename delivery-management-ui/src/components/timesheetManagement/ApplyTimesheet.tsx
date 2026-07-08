import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, startOfWeek, addDays, endOfWeek, startOfDay, subDays } from "date-fns";
import { Trash2, Plus, Info, Check, X, Edit3, Copy } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
    approveTimeSheet,
    createTimesheet,
    getProjectsFortimesheet,
    getTimesheet,
    revokeTimesheet,
    updateTimesheet,
} from "@/lib/api/timesheet-management";
import {
    Project,
    Timesheet,
    UpdateTimesheetPayload,
    CreateTimeSheetPayload,
    TimesheetLeaveRow,
    ApproveTimeSheetPayload,
    ProjectGroup,
    TaskRow,
    ApplyTimesheetProps,
} from "@/models/timesheet-management";
import { LeaveTypes, TaskTypes, TimesheetStatus } from "@/lib/enum/timeSheetManagement";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";

export default function ApplyTimesheet({ mode = 'employee', initialTimesheet = null, userIdForProjects, initialWeekStart, initialWeekEnd, fetchSubmittedTimesheets }: ApplyTimesheetProps) {
    const [weekStart, setWeekStart] = useState<Date | undefined>(startOfWeek(new Date(), { weekStartsOn: 1 }));
    const [weekEnd, setWeekEnd] = useState<Date | undefined>(endOfWeek(new Date(), { weekStartsOn: 1 }));
    const [month, setMonth] = useState<Date>(new Date());
    const [prevWeekStart, setPrevWeekStart] = useState<Date | undefined>(startOfWeek(addDays(new Date(), -7), { weekStartsOn: 1 }));
    const [prevWeekEnd, setPrevWeekEnd] = useState<Date | undefined>(endOfWeek(addDays(new Date(), -7), { weekStartsOn: 1 }));
    const [isEditing, setIsEditing] = useState<boolean>(false)
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectGroups, setProjectGroups] = useState<ProjectGroup[]>([]);
    const [otGroups, setOtGroups] = useState<ProjectGroup[]>([]); // OT projects
    const [leaveRows, setLeaveRows] = useState<TimesheetLeaveRow[]>([]);
    const [status, setStatus] = useState<keyof typeof TimesheetStatus | null>(null);
    const [currentTimesheet, setCurrentTimesheet] = useState<Timesheet | null>(null);
    const [originalTimesheet, setOriginalTimesheet] = useState<Timesheet | null>(null);
    const [prevWeekTimesheet, setPrevWeekTimesheet] = useState<Timesheet | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [managerComment, setManagerComment] = useState<string>("");
    const [showManagerComment, setShowManagerComment] = useState<boolean>(false)
    const [timesheetCopied, setTimesheetCopied] = useState<boolean>(false)


    const weekDays = weekStart ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)) : [];

    const getProjects = async () => {
        let forUser = null
        if (userIdForProjects) {
            forUser = userIdForProjects
        };
        const response = await getProjectsFortimesheet(forUser);
        setProjects(response?.projects || []);
    };

    useEffect(() => {
        getProjects();
        if (initialTimesheet) {
            formatTimesheet(initialTimesheet)
        } else {
            fetchTimesheet(
                weekStart ? format(startOfDay(weekStart), "yyyy-MM-dd") : "",
                weekEnd ? format(startOfDay(weekEnd), "yyyy-MM-dd") : "",
                prevWeekStart ? format(startOfDay(prevWeekStart), "yyyy-MM-dd") : "",
                prevWeekEnd ? format(startOfDay(prevWeekEnd), "yyyy-MM-dd") : "",
            );
        }
        if (initialWeekStart) setWeekStart(startOfDay(initialWeekStart))
        if (initialWeekEnd) setWeekEnd(startOfDay(initialWeekEnd))
    }, [initialTimesheet]);

    useEffect(() => {
        if (weekStart) {
            setMonth(weekStart);
        }
    }, [weekStart]);

    const getTaskKeyByName = (name: string) => {
        const entry = Object.entries(TaskTypes).find(([, v]) => v === name);
        return entry ? entry[0] : "";
    };

    const formatTimesheet = (ts: Timesheet, isCopyFromPrevWeek: boolean = false) => {
        if (!ts) {
            setProjectGroups([]);
            setOtGroups([]);
            setLeaveRows([]);
            setStatus(null);
            return;
        }

        if (!isCopyFromPrevWeek) {
            setCurrentTimesheet(ts);
            setOriginalTimesheet(ts);
        }

        // --- Project Logs ---
        const pg: ProjectGroup[] = ts.timeSheet.logs.map((log) => {
            const rowsMap = new Map<string, TaskRow>();

            // Loop through each day
            [1, 2, 3, 4, 5, 6, 7].forEach((d) => {
                const dayObj = log.day?.[d] || {};

                Object.entries(dayObj).forEach(([uuid, task]) => {
                    const { taskType, hours, billable } = task;

                    if (!rowsMap.has(uuid)) {
                        rowsMap.set(uuid, {
                            id: uuid,
                            taskType: getTaskKeyByName(taskType),
                            hours: [0, 0, 0, 0, 0, 0, 0],
                            billable: billable ?? true,
                        });
                    }

                    const row = rowsMap.get(uuid)!;
                    row.hours[d - 1] = Number(hours || 0);
                });
            });

            return {
                id: `group-${Date.now()}-${Math.random()}`,
                projectId: log.projectId,
                rows: Array.from(rowsMap.values()),
            };
        });

        // --- OT Logs ---
        const ot: ProjectGroup[] = ts?.timeSheet?.ot?.map((log) => {
            const rowsMap = new Map<string, TaskRow>();

            [1, 2, 3, 4, 5, 6, 7].forEach((d) => {
                const dayObj = log.day?.[d] || {};

                Object.entries(dayObj).forEach(([uuid, task]) => {
                    const { taskType, hours, billable } = task;

                    if (!rowsMap.has(uuid)) {
                        rowsMap.set(uuid, {
                            id: uuid,
                            taskType: getTaskKeyByName(taskType),
                            hours: [0, 0, 0, 0, 0, 0, 0],
                            billable: billable ?? true,
                        });
                    }

                    const row = rowsMap.get(uuid)!;
                    row.hours[d - 1] = Number(hours || 0);
                });
            });

            return {
                id: `group-${Date.now()}-${Math.random()}`,
                projectId: log.projectId,
                rows: Array.from(rowsMap.values()),
            };
        }) || [];

        // --- Leaves ---
        const leaves: TimesheetLeaveRow[] = ts?.timeSheet?.leave?.map((lv, idx) => ({
            id: `leave-${idx}`,
            leaveType: lv.type,
            billable: lv.billable,
            hours: [1, 2, 3, 4, 5, 6, 7].map((d) => Number(lv[d] || 0)),
        })) || [];

        // --- Update State ---
        setProjectGroups(pg);
        setOtGroups(ot);
        setLeaveRows(leaves);
        if (!isCopyFromPrevWeek) setStatus(ts?.status?.toString());
    };


    const formatTimeSheetForRequestPayload = () => {
        const logs = projectGroups.map((pg) => {
            const day: Record<string, Record<string, any>> = {};

            // Create empty day buckets
            [1, 2, 3, 4, 5, 6, 7].forEach((d) => (day[d] = {}));

            pg.rows.forEach((r) => {
                const id = r.id;

                [1, 2, 3, 4, 5, 6, 7].forEach((d) => {
                    day[d][id] = {
                        taskType: TaskTypes[r.taskType],
                        hours: String(r.hours[d - 1] || 0),
                        billable: r.billable,
                    };
                });
            });
            return { projectId: pg.projectId, day };
        });

        const ot = otGroups.map((pg) => {
            const day: Record<string, Record<string, any>> = {};
            [1, 2, 3, 4, 5, 6, 7].forEach((d) => (day[d] = {}));

            pg.rows.forEach((r) => {
                const id = r.id;

                [1, 2, 3, 4, 5, 6, 7].forEach((d) => {
                    day[d][id] = {
                        taskType: TaskTypes[r.taskType],
                        hours: String(r.hours[d - 1] || 0),
                        billable: r.billable,
                    };
                });
            });

            return { projectId: pg.projectId, day };
        });

        const leave = leaveRows.map((lv) => ({
            type: lv.leaveType,
            billable: lv.billable,
            ...lv.hours.reduce<Record<string, number>>((acc, h, idx) => {
                acc[(idx + 1).toString()] = h;
                return acc;
            }, {}),
        }));

        return { logs, ot, leave };
    };


    const fetchTimesheet = async (startDate: string, endDate: string, prevStartDate: string, prevEndDate: string): Promise<Timesheet | null> => {
        try {
            const response = await getTimesheet(startDate, endDate, prevStartDate, prevEndDate);
            const ts: Timesheet = response?.timeSheets[0] || null;
            const prevTs: Timesheet = response?.prevTimeSheets[0] || null
            if (ts) {
                formatTimesheet(ts)
            } else {
                setCurrentTimesheet(null)
                setOriginalTimesheet(null)
                setProjectGroups([]);
                setOtGroups([]);
                setLeaveRows([]);
                setStatus(null);
            }
            if (prevTs) setPrevWeekTimesheet(prevTs)
            else setPrevWeekTimesheet(null)

            return ts;
        } catch (error) {
            console.log(error);
            setProjectGroups([]);
            setOtGroups([]);
            setLeaveRows([]);
            setStatus(null);
            setPrevWeekTimesheet(null)
            return null;
        }
    };

    const handleWeekSelect = async (date: Date | undefined) => {
        if (!date) return;
        const start = startOfWeek(date, { weekStartsOn: 1 });
        const end = addDays(start, 6);
        setWeekStart(start);
        setWeekEnd(end);
        const prevStart = startOfWeek(addDays(start, -7), { weekStartsOn: 1 });
        const prevEnd = endOfWeek(addDays(end, -7), { weekStartsOn: 1 });
        setPrevWeekStart(prevStart);
        setPrevWeekEnd(prevEnd);
        const startDate = format(startOfDay(start), "yyyy-MM-dd");
        const endDate = format(startOfDay(end), "yyyy-MM-dd");
        const prevStartDate = format(startOfDay(prevStart), "yyyy-MM-dd");
        const prevEndDate = format(startOfDay(prevEnd), "yyyy-MM-dd");
        const response = await fetchTimesheet(startDate, endDate, prevStartDate, prevEndDate);
        setCurrentTimesheet(response)
        setOriginalTimesheet(response)
        setCalendarOpen(false);
        setTimesheetCopied(false)
        setErrorMessage("")
    };

    const addProject = () => {
        const newGroup: ProjectGroup = {
            id: `group-${Date.now()}-${Math.random()}`,
            projectId: "",
            rows: [
                {
                    id: uuidv4(),
                    taskType: "",
                    billable: true,
                    hours: Array(7).fill(0),
                },
            ],
        };
        setProjectGroups((prev) => [...prev, newGroup]);
    };

    const addOt = () => {
        const newGroup: ProjectGroup = {
            id: `group-${Date.now()}-${Math.random()}`,
            projectId: "",
            rows: [
                {
                    id: uuidv4(),
                    taskType: "",
                    billable: true,
                    hours: Array(7).fill(0),
                },
            ],
        };
        setOtGroups((prev) => [...prev, newGroup]);
    };

    const addTaskRow = (groupId: string, isOT: boolean) => {
        const updater = isOT ? setOtGroups : setProjectGroups;

        updater((prev) =>
            prev.map((pg) => {
                if (pg.id !== groupId) return pg;
                const selectedProject = projects.find((p) => p.id === pg.projectId);
                const isBillableProject = selectedProject?.prjType === 2; // 2 = billable

                // Determine default billable behavior
                let billable = false;
                if (isBillableProject) {
                    billable = true; // default assumption for new task until proven duplicate
                }

                const newRow: TaskRow = {
                    id: uuidv4(),
                    taskType: "",
                    billable,
                    hours: Array(7).fill(0),
                };

                return { ...pg, rows: [...pg.rows, newRow] };
            })
        );
    };

    const removeTaskRow = (groupId: string, rowId: string, isOT: boolean) => {
        const updater = isOT ? setOtGroups : setProjectGroups;
        updater((prev) =>
            prev
                .map((pg) =>
                    pg.id === groupId
                        ? { ...pg, rows: pg.rows.filter((r) => r.id !== rowId) }
                        : pg
                )
                .filter((pg) => pg.rows.length > 0) // remove empty groups
        );
        setErrorMessage("")
    };

    const addLeaveRow = () => {
        const newRow: TimesheetLeaveRow = {
            id: uuidv4(),
            leaveType: "",
            billable: false,
            hours: Array(7).fill(0),
        };
        setLeaveRows((prev) => [...prev, newRow]);
    };

    const removeLeaveRow = (rowId: string) => {
        setLeaveRows((prev) => prev.filter((r) => r.id !== rowId));
        setErrorMessage("")
    };

    const updateProjectMeta = (groupId: string, newProjectId: string, isOT: boolean) => {
        const updater = isOT ? setOtGroups : setProjectGroups;
        const selectedProject = projects.find((p) => p.id === newProjectId);
        const isBillableProject = selectedProject?.prjType === 2;

        updater((prev) =>
            prev.map((pg) => {
                if (pg.id !== groupId) return pg;

                let updatedRows = [...pg.rows];

                if (isBillableProject) {
                    // ✅ Billable project: allow up to 2 per taskType
                    updatedRows = updatedRows.map((r) => {
                        const sameTypeCount = updatedRows.filter(row => row.taskType === r.taskType).length;
                        const alreadyHasBillable = updatedRows.some(
                            row => row.taskType === r.taskType && row.billable && row.id !== r.id
                        );

                        const updated = { ...r };
                        if (r.taskType) {
                            if (sameTypeCount > 1 && alreadyHasBillable) {
                                // second instance
                                updated.billable = false;
                                (updated as any)._forceNonBillable = true;
                            } else {
                                updated.billable = true;
                                delete (updated as any)._forceNonBillable;
                            }
                        }
                        return updated;
                    });
                } else {
                    // ❌ Internal project: only 1 task per type
                    const seen = new Set<string>();

                    updatedRows = updatedRows.map((r) => {
                        const updated = { ...r };

                        // mark all as non-billable + locked
                        updated.billable = false;
                        (updated as any)._forceNonBillable = true;

                        if (r.taskType) {
                            if (seen.has(r.taskType)) {
                                // duplicate taskType → deselect it
                                updated.taskType = "";
                            } else {
                                seen.add(r.taskType);
                            }
                        }

                        return updated;
                    });
                }

                return {
                    ...pg,
                    projectId: newProjectId,
                    rows: updatedRows,
                };
            })
        );
    };

    const updateTaskRowMeta = (
        projectId: string,
        rowId: string,
        key: string,
        value: any,
        isOT: boolean
    ) => {
        const updater = isOT ? setOtGroups : setProjectGroups;

        updater((prev) =>
            prev.map((pg) => {
                if (pg.projectId !== projectId) return pg;

                const selectedProject = projects.find((p) => p.id === projectId);
                const isBillableProject = selectedProject?.prjType === 2;

                let updatedRows = pg.rows.map((r) => ({ ...r }));

                if (key === "taskType") {
                    const sameTypeRows = updatedRows.filter(r => r.taskType === value && r.id !== rowId);
                    const currentRow = updatedRows.find(r => r.id === rowId);
                    if (!currentRow) return pg;

                    if (isBillableProject) {
                        const alreadyHasBillable = sameTypeRows.some(r => r.billable);

                        if (alreadyHasBillable) {
                            // second occurrence: non-billable, locked
                            currentRow.billable = false;
                            (currentRow as any)._forceNonBillable = true;
                        } else {
                            // first occurrence: billable
                            currentRow.billable = true;
                            delete (currentRow as any)._forceNonBillable;
                        }
                    } else {
                        // Non-billable/internal
                        currentRow.billable = false;
                        (currentRow as any)._forceNonBillable = true;
                    }

                    currentRow.taskType = value;
                    updatedRows = updatedRows.map(r => r.id === rowId ? currentRow : r);
                } else {
                    updatedRows = updatedRows.map(r =>
                        r.id === rowId ? { ...r, [key]: value } : r
                    );
                }

                return { ...pg, rows: updatedRows };
            })
        );
    };

    const updateLeaveRowMeta = (rowId: string, key: string, value: any) => {
        setLeaveRows((prev) =>
            prev.map((r) => (r.id === rowId ? { ...r, hours: Array(7).fill(0), [key]: value } : r))
        );
    };

    const updateTaskHours = (
        projectId: string,
        rowId: string,
        dayIdx: number,
        value: string,
        isOT: boolean
    ) => {
        if (!/^\d*(\.\d{0,1})?$/.test(value)) return;

        const isTransient = value === "" || value.endsWith(".");

        const updater = isOT ? setOtGroups : setProjectGroups;
        updater((prev) =>
            prev.map((pg) =>
                pg.projectId === projectId
                    ? {
                        ...pg,
                        rows: pg.rows.map((r) =>
                            r.id === rowId
                                ? {
                                    ...r,
                                    // NOTE: we intentionally allow hours to be either number | string while editing.
                                    hours: r.hours.map((h, i) =>
                                        i === dayIdx ? (isTransient ? value : Number(value)) : h
                                    ),
                                }
                                : r
                        ),
                    }
                    : pg
            )
        );

        // Only check max-hours when we have a proper number
        if (!isTransient && value !== "") {
            const num = Number(value);
            if (num > 18) {
                setErrorMessage("Maximum 18 hours allowed per day");
                return;
            } else {
                setErrorMessage("");
            }
        } else {
            setErrorMessage("");
        }
    };

    const finalizeTaskHours = (
        projectId: string,
        rowId: string,
        dayIdx: number,
        rawValue: string,
        isOT: boolean
    ) => {
        if (rawValue === "") {
            const updater = isOT ? setOtGroups : setProjectGroups;
            updater((prev) =>
                prev.map((pg) =>
                    pg.projectId === projectId
                        ? {
                            ...pg,
                            rows: pg.rows.map((r) =>
                                r.id === rowId
                                    ? { ...r, hours: r.hours.map((h, i) => (i === dayIdx ? 0 : h)) }
                                    : r
                            ),
                        }
                        : pg
                )
            );
            setErrorMessage("");
            return;
        }

        let num = parseFloat(rawValue);
        if (isNaN(num)) num = 0;

        const updater = isOT ? setOtGroups : setProjectGroups;
        updater((prev) =>
            prev.map((pg) =>
                pg.projectId === projectId
                    ? {
                        ...pg,
                        rows: pg.rows.map((r) =>
                            r.id === rowId
                                ? { ...r, hours: r.hours.map((h, i) => (i === dayIdx ? num : h)) }
                                : r
                        ),
                    }
                    : pg
            )
        );
    };

    const updateLeaveHours = (rowId: string, dayIdx: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        if (value === "") {
            setLeaveRows((prev) =>
                prev.map((r) =>
                    r.id === rowId
                        ? { ...r, hours: r.hours.map((h, i) => (i === dayIdx ? 0 : h)) }
                        : r
                )
            );
            setErrorMessage("");
            return;
        }
        let max
        const num = Number(value);
        const currentLeaveRow = leaveRows.find(r => r.id === rowId);
        if (currentLeaveRow?.leaveType === "5") {
            max = 4;
            if (num < 4) {
                setErrorMessage("Half Day Leave selected, minimum 4 hours should be filed")
                return
            }
            setErrorMessage("Half Day Leave selected, maximum 4 hours allowed")
        }
        else {
            max = 8;
            if (num < 8) {
                setErrorMessage("8 hours should be filled for leave/holiday")
                return
            }
            setErrorMessage("Maximum 8 hours allowed for leave/holiday")
        };
        if (num > max) return;
        setErrorMessage("")
        setLeaveRows((prev) =>
            prev.map((r) =>
                r.id === rowId
                    ? { ...r, hours: r.hours.map((h, i) => (i === dayIdx ? num : h)) }
                    : r
            )
        );
    };

    // Totals
    const dailyTotals = weekDays.map((_, idx) => {
        const projectSum = projectGroups.reduce(
            (sum, pg) =>
                sum + pg.rows.reduce((rsum, r) => rsum + (Number(r.hours[idx]) || 0), 0),
            0
        );
        const otSum = otGroups.reduce(
            (sum, pg) =>
                sum + pg.rows.reduce((rsum, r) => rsum + (Number(r.hours[idx]) || 0), 0),
            0
        );
        const leaveSum = leaveRows.reduce((sum, r) => sum + (r.hours[idx] || 0), 0);
        return projectSum + leaveSum + otSum;
    });

    useEffect(() => {
        const overLimitDays = dailyTotals
            .map((total, idx) => (total > 14 ? idx : -1))
            .filter((idx) => idx !== -1);

        if (overLimitDays.length > 0) {
            const dayNames = overLimitDays
                .map((idx) => format(weekDays[idx], "EEE dd"))
                .join(", ");
            setErrorMessage(`Working hours exceed 14 hours on: ${dayNames}`);
        } else {
            setErrorMessage((prev) =>
                prev.startsWith("Working hours exceed") ? "" : prev
            );
        }
    }, [dailyTotals]);

    const weekTotal = dailyTotals.reduce((a, b) => a + b, 0);
    // const weeklyWorkingHours =
    //     projectGroups.reduce<number>((sum, pg) => {
    //         const groupSum = pg.rows.reduce<number>((rsum, r) => {
    //             const rowHours = r.hours.slice(0, 5).reduce<number>(
    //                 (a, h) => a + (Number(h) || 0),
    //                 0
    //             );
    //             return rsum + rowHours;
    //         }, 0);
    //         return sum + groupSum;
    //     }, 0) +
    //     leaveRows.reduce<number>((sum, r) => {
    //         const leaveRowHours = r.hours.slice(0, 5).reduce<number>(
    //             (a, h) => a + (Number(h) || 0),
    //             0
    //         );
    //         return sum + leaveRowHours;
    //     }, 0);


    const billableTotal =
        projectGroups.reduce<number>((sum, pg) => {
            const groupBillable = pg.rows
                .filter((r) => r.billable)
                .reduce<number>((rsum, r) => {
                    const rowHours = r.hours.reduce<number>(
                        (a, h) => a + (Number(h) || 0),
                        0
                    );
                    return rsum + rowHours;
                }, 0);
            return sum + groupBillable;
        }, 0) +
        leaveRows
            .filter((r) => r.billable)
            .reduce<number>(
                (sum, r) =>
                    sum +
                    r.hours.reduce<number>((a, h) => a + (Number(h) || 0), 0),
                0
            );

    const otBillableTotal = otGroups.reduce<number>((sum, pg) => {
        const groupBillable = pg.rows
            .filter((r) => r.billable)
            .reduce<number>((rsum, r) => {
                const rowHours = r.hours.reduce<number>(
                    (a, h) => a + (Number(h) || 0),
                    0
                );
                return rsum + rowHours;
            }, 0);
        return sum + groupBillable;
    }, 0);

    const otNonBillableTotal = otGroups.reduce<number>((sum, pg) => {
        const groupNonBillable = pg.rows
            .filter((r) => !r.billable)
            .reduce<number>((rsum, r) => {
                const rowHours = r.hours.reduce<number>(
                    (a, h) => a + (Number(h) || 0),
                    0
                );
                return rsum + rowHours;
            }, 0);
        return sum + groupNonBillable;
    }, 0);

    const nonBillableTotal =
        projectGroups.reduce<number>((sum, pg) => {
            const groupNonBillable = pg.rows
                .filter((r) => !r.billable)
                .reduce<number>((rsum, r) => {
                    const rowHours = r.hours.reduce<number>(
                        (a, h) => a + (Number(h) || 0),
                        0
                    );
                    return rsum + rowHours;
                }, 0);
            return sum + groupNonBillable;
        }, 0) +
        leaveRows
            .filter((r) => !r.billable)
            .reduce<number>(
                (sum, r) =>
                    sum +
                    r.hours.reduce<number>((a, h) => a + (Number(h) || 0), 0),
                0
            );


    const handleSubmit = async (isDraft: boolean, isRejecting?: boolean, rejectComment?: string) => {
        if (!weekStart || !weekEnd) return;
        const { logs, ot, leave } = formatTimeSheetForRequestPayload()
        if (!currentTimesheet) {
            const payload: CreateTimeSheetPayload = {
                startDate: format(weekStart, "yyyy-MM-dd"),
                endDate: format(weekEnd, "yyyy-MM-dd"),
                timeSheet: { logs, leave, ot },
            };
            if (isDraft) payload.isDraft = true;

            try {
                const response = await createTimesheet(payload);
                setCurrentTimesheet(response.timeSheet);
                setStatus(response.timeSheet.status.toString());
                toast.success(response.message, { containerId: "timesheet-management" });
            } catch {
                toast.error("Failed to submit timesheet!", { containerId: "timesheet-management" });
            }
        } else {
            const putRequestPayload: UpdateTimesheetPayload = {
                timeSheetId: currentTimesheet.id,
                timeSheet: { logs, leave, ot },
            };
            if (isDraft) putRequestPayload.isDraft = true;
            else if (isRejecting) {
                putRequestPayload.isRejecting = true;
                putRequestPayload.rejectComment = rejectComment;
                delete putRequestPayload.timeSheet
            }
            else putRequestPayload.isSubmit = true;

            try {
                const response = await updateTimesheet(putRequestPayload);
                setCurrentTimesheet(response.timeSheet);
                setStatus(response.timeSheet.status.toString());
                toast.success(response.message || "Timesheet updated successfully!", { containerId: "timesheet-management" });
                if (fetchSubmittedTimesheets) await fetchSubmittedTimesheets()
            } catch {
                toast.error("Failed to submit/update timesheet!", { containerId: "timesheet-management" });
            }
        }
    };

    const handleApproveTimesheet = async () => {
        const { logs, ot, leave } = formatTimeSheetForRequestPayload();
        try {
            const payload: ApproveTimeSheetPayload = {
                startDate: currentTimesheet?.startDate || "",
                endDate: currentTimesheet?.endDate || "",
                timeSheetId: currentTimesheet?.id || "",
                forUser: currentTimesheet?.forUser || "",
                appliedOn: currentTimesheet?.appliedOn || "",
                timeSheet: { logs, ot, leave }
            }
            const response = await approveTimeSheet(payload);
            toast.success(response.message || 'Timesheet approved successfully!', { containerId: "timesheet-management" })
            if (fetchSubmittedTimesheets) await fetchSubmittedTimesheets()
        } catch (error) {
            toast.error("Failed to approve timesheet", { containerId: "timesheet-management" })
        }
    }

    const handleRevokeTimesheet = async () => {
        try {
            const response = await revokeTimesheet({ timeSheetId: currentTimesheet?.timeSheetId })
            toast.success(response.message || "Timesheet revoked successfully", { containerId: "timesheet-management" })
            if (fetchSubmittedTimesheets) await fetchSubmittedTimesheets()
        } catch (error) {
            toast.error("Failed to revoke timesheet", { containerId: "timesheet-management" })
        }
    }

    const handleCopyTimesheet = () => {
        if (prevWeekTimesheet) {
            formatTimesheet(prevWeekTimesheet, true);
            setTimesheetCopied(true)
            toast.success("Previous week timesheet copied. Please submit to save changes", { containerId: "timesheet-management" })
        } else {
            setTimesheetCopied(false)
            toast.error("No timesheet found for previous week to copy", { containerId: "timesheet-management" })
        }
    }

    const isLocked = mode === "employee" ? status === "2" || status === "3" || status === "5" : !isEditing;

    const canAddProject = projectGroups.length >= projects.length ? false : true

    const canAddOT = otGroups.length >= projects.length ? false : true

    const renderTaskRow = (
        pg: ProjectGroup,
        row: TaskRow,
        rowIdx: number,
        isOT: boolean
    ) => {

        const selectedProject = projects.find((p) => p.id === pg.projectId);
        const isBillableProject = selectedProject?.prjType === 2;

        const taskCountMap = pg.rows.reduce<Record<string, number>>((acc, r) => {
            if (r.taskType) acc[r.taskType] = (acc[r.taskType] || 0) + 1;
            return acc;
        }, {});

        const taskOptions = Object.entries(TaskTypes).filter(([taskKey]) => {
            const usedCount = taskCountMap[taskKey] || 0;
            if (isBillableProject) {
                return usedCount < 2 || row.taskType === taskKey;
            } else {
                return usedCount < 1 || row.taskType === taskKey;
            }
        });

        const usedProjects = new Set(
            (isOT ? otGroups : projectGroups)
                .map((g) => g.projectId).filter(Boolean)
        );

        const projectOptions = projects.filter(
            (p) => !usedProjects.has(p.id) || p.id === pg.projectId
        );

        const projectName =
            projects.find((p) => p.id === pg.projectId)?.name || "Select Project";

        const selectedProjectType = projects.find((p) => p.id === pg.projectId)?.prjType;

        return (
            <div
                key={row.id}
                className={`grid grid-cols-[180px_180px_repeat(7,60px)_50px_40px_40px] gap-2 items-center text-sm rounded-lg p-2`}
            >
                {rowIdx === 0 && (
                    <div className="row-span-full flex items-center">
                        <Select value={pg.projectId}
                            onValueChange={(v) => updateProjectMeta(pg.id, v, isOT)}
                            disabled={isLocked}
                        >
                            <SelectTrigger className="h-9 rounded-lg dark:border-white/20">
                                <SelectValue placeholder="Select Project">{projectName}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {projectOptions.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>
                                        {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
                {rowIdx !== 0 && <div></div>}
                <Select
                    value={row.taskType}
                    onValueChange={(v) => updateTaskRowMeta(pg.projectId, row.id, "taskType", v, isOT)}
                    disabled={isLocked}
                >
                    <SelectTrigger className="dark:border-white/20">
                        <SelectValue placeholder="Select Task Type" />
                    </SelectTrigger>
                    <SelectContent>
                        {taskOptions.map(([taskId, taskName]) => (
                            <SelectItem key={taskId} value={taskId}>
                                {taskName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {/* Hours */}
                {weekDays.map((_, idx) => (
                    <Input
                        key={idx}
                        type="text"
                        className="h-9 text-right dark:border-white/20"
                        value={row.hours[idx]}
                        onChange={(e) => updateTaskHours(pg.projectId, row.id, idx, e.target.value, isOT)}
                        onBlur={(e) =>
                            finalizeTaskHours(pg.projectId, row.id, idx, e.target.value, isOT)
                        }
                        disabled={isLocked}
                    />
                ))}
                {/* Billable */}
                <div className="flex justify-center">
                    <Checkbox
                        checked={row.billable}
                        onCheckedChange={(v) =>
                            updateTaskRowMeta(pg.projectId, row.id, "billable", !!v, isOT)
                        }
                        disabled={
                            isLocked ||
                            selectedProjectType !== 2 ||
                            (row as any)._forceNonBillable
                        }
                    />
                </div>

                {/* Delete */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-red-100"
                    onClick={() => removeTaskRow(pg.id, row.id, isOT)}
                    disabled={
                        isLocked
                    }
                >
                    <Trash2 className="w-4 h-4 text-red-500" />
                </Button>

                {/* Add Row */}
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="hover:bg-blue-100"
                        onClick={() => addTaskRow(pg.id, isOT)}
                        disabled={
                            isLocked ||
                            pg.rows.length >=
                            Object.keys(TaskTypes).length
                        }
                    >
                        <Plus className="w-4 h-4 text-blue-500" />
                    </Button>
                    <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                        {isOT ? "OT Hours" : "Project Hours"}
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Week Picker */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground mr-2">
                            Select a week:
                        </label>
                        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-[220px] justify-start" disabled={mode === "manager" ? true : false}>
                                    {weekStart
                                        ? `${format(weekStart, "dd MMM yyyy")} - ${format(
                                            weekEnd!,
                                            "dd MMM yyyy"
                                        )}`
                                        : "Pick a week"}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="p-0 rounded-xl shadow-md">
                                <Calendar
                                    mode="single"
                                    selected={weekStart}
                                    onSelect={handleWeekSelect}
                                    weekStartsOn={1}
                                    month={month}
                                    onMonthChange={setMonth}
                                    disabled={(date) => {
                                        const today = startOfDay(new Date());
                                        return date > today || [0, 6].includes(date.getDay());
                                    }}
                                    modifiers={{
                                        ...(weekStart && weekEnd
                                            ? { selectedWeek: { from: weekStart, to: weekEnd } }
                                            : {}),
                                        ...(weekStart ? { weekStartDay: weekStart } : {}),
                                        ...(weekEnd ? { weekEndDay: weekEnd } : {}),
                                    }}
                                    modifiersClassNames={{
                                        selectedWeek:
                                            "bg-blue-100 text-blue-800 font-semibold rounded-none",
                                        weekStartDay: "rounded-l-full",
                                        weekEndDay: "rounded-r-full",
                                    }}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <button
                        className={`${mode === "employee" ? 'visible' : 'hidden'} flex items-center gap-2 text-sm text-blue-600 disabled:text-gray-400 disabled:font-medium disabled:cursor-not-allowed`}
                        onClick={handleCopyTimesheet}
                        disabled={timesheetCopied || !prevWeekTimesheet || isLocked}
                    >
                        <Copy className="h-4 w-4" /> Copy Prev Week Timesheet
                    </button>
                </div>
                {mode === "manager" && status !== "4" ? (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setIsEditing(true)} className={`${isEditing || status === "3" || showManagerComment ? 'hidden' : 'visible'}`}>
                            <Edit3 className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button
                            variant="outline" className={`border-green-600 text-green-600 dark:border-green-400 dark:text-green-400 ${status === "3" || showManagerComment ? 'hidden' : 'visible'}`}
                            onClick={() => handleApproveTimesheet()}
                        >
                            <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button variant="destructive" className={`${isEditing || status === "3" || showManagerComment ? 'hidden' : 'visible'}`} onClick={() => setShowManagerComment(true)}>
                            <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
                        <Button variant="destructive" className={`${isEditing ? 'visible' : 'hidden'} ${status === "3" || showManagerComment ? 'hidden' : ''}`}
                            onClick={() => {
                                if (originalTimesheet) {
                                    formatTimesheet(originalTimesheet); // reset form state
                                    setCurrentTimesheet(originalTimesheet);
                                }
                                setIsEditing(false);
                            }}>
                            <X className="h-4 w-4 mr-1" /> Cancel
                        </Button>
                        <Button variant="destructive" className={`${status === "3" ? 'visible' : 'hidden'}`}
                            onClick={() => handleRevokeTimesheet()}
                        >
                            <X className="h-4 w-4 mr-1" />Revoke
                        </Button>
                    </div>
                ) : (status && (<div className="flex gap-2 items-center">
                    <div
                        className={`px-4 py-2 text-center rounded-lg text-sm font-medium ${status === "3"
                            ? "bg-green-100 dark:bg-green-700/20 text-green-700"
                            : status === "4"
                                ? "bg-red-100 dark:bg-red-700/20 text-red-700"
                                : "bg-yellow-100 dark:bg-yellow-700/20 text-yellow-700"
                            }`}
                    >
                        {TimesheetStatus[status]}
                    </div>
                </div>))}
            </div>
            {/* Error Message */}
            {errorMessage && (
                <div className="flex items-center gap-2 text-red-600 font-normal text-sm border border-red-200 dark:border border-red-400 px-4 py-2 rounded-lg">
                    <Info className="text-red-600 w-5 h-5" /> {errorMessage}
                </div>
            )}
            {status === "4" && currentTimesheet?.rejectComment && (
                <div className="mt-3 p-3 rounded-lg border bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-sm text-red-700 dark:text-red-300 whitespace-pre-line">
                    <div className="font-semibold mb-1">Manager’s Comment:</div>
                    <div>{currentTimesheet.rejectComment}</div>
                </div>
            )}
            {mode === "manager" && showManagerComment && (
                <div className={`mt-3 space-y-1 flex items-center gap-2`}>
                    <Label htmlFor="manager-comments" className="text-sm">
                        Manager comments
                    </Label>
                    <Input
                        id="manager-comments"
                        value={managerComment}
                        onChange={(e) => setManagerComment(e.target.value)}
                    />
                    <Button onClick={() => handleSubmit(false, true, managerComment)}>
                        <Check className="h-4 w-4 mr-1" />
                    </Button>
                    <Button onClick={() => {
                        if (originalTimesheet) {
                            formatTimesheet(originalTimesheet); // reset form state
                            setCurrentTimesheet(originalTimesheet);
                        }
                        setIsEditing(false);
                        setShowManagerComment(false)
                    }}>
                        <X className="h-4 w-4 mr-1" />
                    </Button>
                </div>
            )}
            {/* Timesheet Grid */}
            {weekDays.length > 0 && (
                <div className="rounded-xl border bg-card shadow-md p-6 space-y-6">
                    {/* Add buttons */}
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addProject()}
                            disabled={isLocked || !canAddProject}
                        >
                            <Plus className="w-4 h-4 mr-1" /> Add Project
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addLeaveRow()}
                            disabled={isLocked || leaveRows.length >= Object.keys(LeaveTypes).length}
                        >
                            <Plus className="w-4 h-4 mr-1" /> Add Holiday / Leave
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addOt()}
                            disabled={isLocked || !canAddOT}
                        >
                            <Plus className="w-4 h-4 mr-1" /> Add OT
                        </Button>
                    </div>

                    {/* Header Row */}
                    {(projectGroups.length > 0 || leaveRows.length > 0) && (
                        <div className="grid grid-cols-[180px_180px_repeat(7,60px)_70px_50px_50px] gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            <div>Project</div>
                            <div>Task</div>
                            {weekDays.map((d) => (
                                <div key={d.toString()} className="text-center">
                                    {format(d, "EEE dd")}
                                </div>
                            ))}
                            <div className="text-center">Billable</div>
                            <div></div>
                            <div></div>
                        </div>
                    )}

                    {/* Project Groups */}
                    {projectGroups.map((pg) => (
                        <div key={pg.id} className="border bg-muted/20 dark:bg-muted/30 rounded-lg dark:border-muted/50">
                            {pg.rows.map((row, idx) => renderTaskRow(pg, row, idx, false))}
                        </div>
                    ))}

                    {/* OT Groups */}
                    {otGroups.map((pg) => (
                        <div key={pg.id} className="border bg-yellow-50 dark:bg-yellow-700/20 rounded-lg dark:border-muted/50">
                            {pg.rows.map((row, idx) => renderTaskRow(pg, row, idx, true))}
                        </div>
                    ))}

                    {/* Leave Rows */}
                    {leaveRows.map((row) => (
                        <div
                            key={row.id}
                            className="grid grid-cols-[180px_180px_repeat(7,60px)_60px_50px_50px] gap-2 items-center text-sm rounded-lg p-2 border bg-red-50 dark:bg-red-700/20"
                        >
                            <Select
                                value={row.leaveType}
                                onValueChange={(v) => updateLeaveRowMeta(row.id, "leaveType", v)}
                                disabled={isLocked}
                            >
                                <SelectTrigger className="h-9 rounded-lg">
                                    <SelectValue placeholder="Select Leave Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(LeaveTypes)
                                        .filter(([key]) => !leaveRows.some((r) => r.leaveType === key) || row.leaveType === key)
                                        .map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>

                            <div></div>

                            {weekDays.map((_, idx) => (
                                <Input
                                    key={idx}
                                    type="text"
                                    className="h-9 text-right"
                                    value={row.hours[idx]}
                                    onChange={(e) => updateLeaveHours(row.id, idx, e.target.value)}
                                    disabled={isLocked || idx === 5 || idx === 6}
                                />
                            ))}

                            <div className="flex justify-center">
                                <Checkbox
                                    checked={row.billable}
                                    onCheckedChange={(v) => updateLeaveRowMeta(row.id, "billable", !!v)}
                                    disabled={true}
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="hover:bg-red-100"
                                    onClick={() => removeLeaveRow(row.id)}
                                    disabled={isLocked}
                                >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                                    Leave Hours
                                </span>
                            </div>
                            <div></div>

                        </div>
                    ))}

                    {/* Daily Total Row */}
                    <div className="grid grid-cols-[180px_190px_repeat(7,60px)_90px] gap-2 items-center text-sm border-t pt-2">
                        <div className="text-right pr-2 col-span-2 font-semibold text-gray-700 dark:text-gray-300">
                            Total Hours →
                        </div>

                        {dailyTotals.map((total, idx) => (
                            <Input
                                key={idx}
                                type="text"
                                readOnly
                                value={total}
                                className={`h-9 text-right font-semibold border dark:border-white/20 ${total > 14
                                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                    : "bg-muted/30 dark:bg-muted/20"
                                    }`}
                            />
                        ))}

                        <Input
                            readOnly
                            value={weekTotal}
                            className="h-9 text-center font-bold text-blue-600 bg-muted/30 dark:bg-muted/20 border dark:border-white/20"
                        />
                    </div>

                </div>
            )}
            {/* Totals */}
            <div className="flex gap-3 flex-wrap text-sm font-medium">
                <span className="px-3 py-1 rounded-full bg-muted/70">
                    Total: <strong>{weekTotal}</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-700">
                    Billable: <strong>{billableTotal}</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-muted/70">
                    Non-Billable: <strong>{nonBillableTotal}</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-yellow-50 dark:bg-yellow-700/20 text-amber-700">
                    OT Billable: <strong>{otBillableTotal}</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-muted/70">
                    OT Non-Billable: <strong>{otNonBillableTotal}</strong>
                </span>
            </div>
            {/* Actions */}
            {!isLocked && mode === "employee" && (
                <div className="flex gap-3">
                    <Button
                        onClick={() => handleSubmit(true)}
                        disabled={!weekStart || (projectGroups.length === 0 && leaveRows.length === 0) || status === "4"}
                    >
                        Save Draft
                    </Button>
                    <Button
                        onClick={() => handleSubmit(false)}
                        disabled={
                            !weekStart ||
                            !weekEnd ||
                            (projectGroups.length === 0 && leaveRows.length === 0) ||
                            // weeklyWorkingHours < 40 ||
                            startOfDay(new Date()) < startOfDay(subDays(weekEnd, 2)) ||
                            !!errorMessage
                        }
                    >
                        Submit Timesheet
                    </Button>
                </div>
            )}
        </div>
    );
}
