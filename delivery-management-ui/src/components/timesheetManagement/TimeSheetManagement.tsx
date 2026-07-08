import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/store";
import ApplyTimesheet from "./ApplyTimesheet";
import ApproveTimesheet from "./ApproveTimesheet";
import TimesheetReports from "./TimesheetReports";
import { ToastContainer } from "react-toastify";

export default function TimeSheetManagement() {
    const { userContext } = useAppStore();
    const scopes = userContext?.scopes;

    const tabs: string[] = [];
    if (scopes?.canApplyForTimesheet) tabs.push("apply");
    if (scopes?.canApproveTimesheet) tabs.push("approve");
    if (scopes?.canDownloadTimesheetReport) tabs.push("reports");

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-semibold text-foreground">Timesheet Management</h1>
            <ToastContainer
                containerId="timesheet-management"
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
            <Tabs defaultValue={tabs[0]} className="w-full">
                <TabsList className="mb-4 bg-muted/50 rounded-xl p-1">
                    {tabs.includes("apply") && (
                        <TabsTrigger value="apply" className="rounded-lg px-4 py-2">
                            Timesheet
                        </TabsTrigger>
                    )}
                    {tabs.includes("approve") && (
                        <TabsTrigger value="approve" className="rounded-lg px-4 py-2">
                            Approve / Reject Timesheet
                        </TabsTrigger>
                    )}
                    {tabs.includes("reports") && (
                        <TabsTrigger value="reports" className="rounded-lg px-4 py-2">
                            Reports
                        </TabsTrigger>
                    )}
                </TabsList>

                {tabs.includes("apply") && (
                    <TabsContent value="apply">
                        <div className="p-6 border rounded-2xl shadow bg-card space-y-3">
                            <ApplyTimesheet mode="employee" />
                        </div>
                    </TabsContent>
                )}

                {tabs.includes("approve") && (
                    <TabsContent value="approve">
                        <div className="p-6 border rounded-2xl shadow bg-card space-y-3">
                            <ApproveTimesheet />
                        </div>
                    </TabsContent>
                )}

                {tabs.includes("reports") && (
                    <TabsContent value="reports">
                        <div className="p-6 border rounded-2xl shadow bg-card space-y-3">
                            <TimesheetReports />
                        </div>
                    </TabsContent>
                )}
            </Tabs>
        </div>
    );
}
