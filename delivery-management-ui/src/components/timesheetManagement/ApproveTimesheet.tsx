import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Timesheet
} from "@/models/timesheet-management";
import { getApprovedTimesheets, getSubmittedTimesheets } from "@/lib/api/timesheet-management";
import ApplyTimesheet from "./ApplyTimesheet";
import { useTheme } from "../theme/theme-provider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ApproveTimesheet() {
    const [submittedTimesheets, setSubmittedTimesheets] = useState<Timesheet[]>([]);
    const [selectedTimesheet, setSelectedTimesheet] = useState<Timesheet | null>(null);
    const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
    const [search, setSearch] = useState("");
    const listRef = useRef<HTMLDivElement | null>(null);
    const { theme } = useTheme();

    useEffect(() => {
        fetchSubmittedTimesheets();
    }, [tab]);

    useEffect(() => {
        if (selectedTimesheet && listRef.current) {
            const card = document.getElementById(`timesheet-card-${selectedTimesheet.id}`);
            if (card) {
                const container = listRef.current;
                const cardTop = card.offsetTop;
                const cardBottom = cardTop + card.offsetHeight;

                if (cardTop < container.scrollTop) {
                    container.scrollTo({ top: cardTop, behavior: "smooth" });
                } else if (cardBottom > container.scrollTop + container.clientHeight) {
                    container.scrollTo({
                        top: cardBottom - container.clientHeight,
                        behavior: "smooth",
                    });
                }
            }
        }
    }, [selectedTimesheet]);

    const fetchSubmittedTimesheets = async () => {
        try {
            if (tab === "pending") {
                const response = await getSubmittedTimesheets('pending')
                setSubmittedTimesheets(response.timeSheets || []);
                setSelectedTimesheet(null)
            } else if (tab === "rejected") {
                const response = await getSubmittedTimesheets('rejected')
                setSubmittedTimesheets(response.timeSheets || []);
                setSelectedTimesheet(null)
            } else {
                const response = await getApprovedTimesheets();
                setSubmittedTimesheets(response.timeSheets || []);
                setSelectedTimesheet(null)
            }

        } catch (error) {
            console.log(error);
            setSubmittedTimesheets([]);
            setSelectedTimesheet(null);
        }
    };

    // Filter by search
    const filteredSheets = submittedTimesheets.filter((s) => {
        if (search) return s.employeeName?.toLowerCase().includes(search.toLowerCase())
        else return submittedTimesheets
    });

    return (
        <div className="space-y-6">
            <div className="bg-card rounded-xl shadow-sm p-4">
                {/* Tabs */}
                <Tabs defaultValue={tab} onValueChange={(value) => setTab(value as "pending" | "approved" | "rejected")} className="w-full">
                    <TabsList className="mb-4 bg-muted/50 rounded-xl p-1">
                        <TabsTrigger
                            value="pending"
                            className="rounded-lg px-4 py-2 data-[state=active]:bg-card data-[state=active]:text-black dark:data-[state=active]:bg-black dark:data-[state=active]:text-white"
                        >
                            Pending
                        </TabsTrigger>
                        <TabsTrigger
                            value="approved"
                            className="rounded-lg px-4 py-2 data-[state=active]:bg-card data-[state=active]:text-black dark:data-[state=active]:bg-black dark:data-[state=active]:text-white"
                        >
                            Approved
                        </TabsTrigger>
                        <TabsTrigger
                            value="rejected"
                            className="rounded-lg px-4 py-2 data-[state=active]:bg-card data-[state=active]:text-black dark:data-[state=active]:bg-black dark:data-[state=active]:text-white"
                        >
                            Rejected
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Search bar */}
                <Input
                    type="text"
                    placeholder="Search employee..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mb-4 w-full"
                />

                {/* Timesheet list */}
                <div ref={listRef} id="timesheet-list" className="space-y-2 max-h-[400px] overflow-auto pr-1" style={{ scrollbarColor: theme === "dark" ? '#4a4a4a #1a1a1a' : '' }}>
                    {filteredSheets.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                            No timesheets found
                        </p>
                    ) : (
                        filteredSheets.map((s) => (
                            <button
                                key={s.id}
                                id={`timesheet-card-${s.id}`}
                                onClick={() => {
                                    setSelectedTimesheet(s)
                                    document.getElementById("timesheet-detail")?.scrollIntoView({
                                        behavior: "smooth",
                                        block: "start",
                                    });
                                }}
                                className={`w-full text-left rounded-lg p-3 border transition ${selectedTimesheet?.id === s.id
                                    ? "bg-blue-300/30 border-primary"
                                    : "bg-background border hover:bg-blue-300/30 hover:border-primary"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="font-medium">{s.employeeName}</div>
                                    <span
                                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${tab === "pending"
                                            ? "bg-yellow-100 text-yellow-700" : tab === "rejected" ? "bg-red-100 text-red-700"
                                                : "bg-green-100 text-green-700"
                                            }`}
                                    >
                                        {tab === "pending" ? "Pending" : tab === "rejected" ? "Rejected" : "Approved"}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                    <p>Applied On - {format(parseISO(s.appliedOn), "dd MMM yyyy")}</p>
                                    <Badge>
                                        {format(parseISO(s.startDate), "dd MMM")} –{" "}
                                        {format(parseISO(s.endDate), "dd MMM")}
                                    </Badge>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Timesheet detail */}
            <div id="timesheet-detail" className="bg-card rounded-xl shadow-sm p-4 border">
                {selectedTimesheet ? (
                    <>
                        {/* Navigation buttons */}
                        <div className="flex justify-between items-center mb-4">
                            <div className="font-medium text-muted-foreground">{selectedTimesheet.employeeName}</div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const idx = filteredSheets.findIndex(
                                            (s) => s.id === selectedTimesheet.id
                                        );
                                        if (idx > 0) setSelectedTimesheet(filteredSheets[idx - 1]);
                                    }}
                                    disabled={
                                        filteredSheets.findIndex((s) => s.id === selectedTimesheet.id) ===
                                        0
                                    }
                                >
                                    Prev
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const idx = filteredSheets.findIndex(
                                            (s) => s.id === selectedTimesheet.id
                                        );
                                        if (idx < filteredSheets.length - 1)
                                            setSelectedTimesheet(filteredSheets[idx + 1]);
                                    }}
                                    disabled={
                                        filteredSheets.findIndex((s) => s.id === selectedTimesheet.id) ===
                                        filteredSheets.length - 1
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>

                        {/* Timesheet editor */}
                        <ApplyTimesheet
                            mode="manager"
                            userIdForProjects={selectedTimesheet?.forUser || null}
                            initialTimesheet={selectedTimesheet}
                            initialWeekStart={parseISO(selectedTimesheet.startDate)}
                            initialWeekEnd={parseISO(selectedTimesheet.endDate)}
                            fetchSubmittedTimesheets={fetchSubmittedTimesheets}
                        />
                    </>
                ) : (
                    <div className="flex items-center justify-center h-40 text-gray-500">
                        Select a timesheet to view and edit
                    </div>
                )}
            </div>
        </div>
    );

}