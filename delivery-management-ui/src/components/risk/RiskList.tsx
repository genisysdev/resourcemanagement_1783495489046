import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Edit, Trash2 } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import { Button } from "@/components/ui/button";
import { Risk, RiskFormData } from "@/models/risk";
import { RiskDialog } from "./RiskDialog";
import { LoadingSpinner } from "../common/LoadingSpinner";

import {
  saveRiskData,
  updateRiskData,
  deleteRiskData,
  getRiskDataById,
} from "@/lib/api/risk";

import { getRiskStatus } from "@/lib/utils/riskUtils";
import { Tooltip } from "antd";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RiskListProps {
  projectId: string;
  projectName: string;
  projectCode: string;
}

export const RiskList = ({
  projectId,
  projectName,
  projectCode,
}: RiskListProps) => {
  const [risk, setRisk] = useState<Risk[]>([]);
  const [isDisable, setIsDisable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadRisks = async (value: string) => {
    setIsLoading(true);
    try {
      const fetchRisks = await getRiskDataById(value);
      setRisk(Array.isArray(fetchRisks) ? fetchRisks : [fetchRisks]);
    } catch (error) {
      console.error("Failed to load Risk Data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRisks(projectId);
  }, [projectId]);

  useEffect(() => {
    const featureDisable = localStorage.getItem("featureDisable") === "true";
    setIsDisable(featureDisable);
  }, []);

  const handleSave = async (data: RiskFormData) => {
    setIsLoading(true);
    try {
      const savedRisk = await saveRiskData(data) as unknown as { message: string; risk: Risk };
      const { message, risk: saved } = savedRisk;
      setRisk((prev) => [...prev, saved]);
      loadRisks(data.prjId);
      if (message) toast.success(message);
    } catch (error) {
      console.error("Failed to save risk:", error);
      toast.error("Failed to add Risk");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (id: string, data: RiskFormData) => {
    setIsLoading(true);
    try {
      const updatedRisk = await updateRiskData(id, data);
      setRisk((prev) => prev.map((risk) => (risk.riskId === id ? updatedRisk : risk)));
      toast.success("Risk updated successfully!", { style: { fontSize: "12px" } });
    } catch (error) {
      console.error("Failed to update risk:", error);
      toast.error("Failed to update Risk.", { style: { fontSize: "12px" } });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this risk?")) {
      setIsLoading(true);
      try {
        await deleteRiskData(id);
        setRisk((prev) => prev.filter((risk) => risk.riskId !== id));
        toast.success("Risk deleted successfully!", { style: { fontSize: "12px" } });
      } catch (error) {
        console.error("Error deleting risk:", error);
        toast.error("Failed to delete risk.", { style: { fontSize: "12px" } });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const calculateRiskScore = (impactLevel: number, probabilityLevel: number) => {
    return impactLevel * probabilityLevel;
  };

  const getRiskScoreColor = (score: number) => {
    if (score === 25) return "bg-red-500 text-white";
    if (score >= 15 && score <= 20) return "bg-orange-500 text-white";
    if (score >= 6 && score <= 12) return "bg-yellow-500 text-black";
    if (score >= 1 && score <= 5) return "bg-green-500 text-white";
    return "";
  };

  const cellStyle = "text-xs px-2 py-3 text-[hsl(var(--foreground))] dark:text-[hsl(var(--foreground))]";

  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <p className="text-xl font-bold tracking-tight">Risks</p>
        {!isDisable && (
          <RiskDialog
            key={Math.random()}
            onSave={handleSave}
            Pname={projectName}
            Pcode={projectCode}
            Pid={projectId}
          />
        )}
      </div>

      <div className="rounded-lg overflow-x-auto max-w-full">
        {/* Table Header */}
        <Table className="min-w-full table-fixed bg-[#ffffff] dark:bg-[hsl(var(--card))]">
          <TableHeader className="bg-[#4682c7] sticky top-0 z-10 shadow-sm text-white dark:bg-[#4682c7]">
            <TableRow>
              <TableHead className="w-[15%] px-2 text-white dark:text-white">Description</TableHead>
              <TableHead className="w-[10%] px-1 text-white dark:text-white">Risk Type</TableHead>
              <TableHead className="w-[5%] px-1 text-white dark:text-white">Impact</TableHead>
              <TableHead className="w-[8%] px-1 text-white dark:text-white">Probability</TableHead>
              <TableHead className="w-[4%] px-0 text-white dark:text-white">Score</TableHead>
              <TableHead className="w-[12%] px-0 text-white dark:text-white">Mitigation</TableHead>
              <TableHead className="w-[12%] px-0 text-white dark:text-white">Contingency<br />Plan</TableHead>
              <TableHead className="w-[12%] px-0 text-white dark:text-white">Update/<br />Comment</TableHead>
              <TableHead className="w-[8%] text-white px-5 dark:text-white">Status</TableHead>
              {!isDisable && <TableHead className="w-[8%] px-1 text-white dark:text-white">Actions</TableHead>}
            </TableRow>
          </TableHeader>
        </Table>

        {/* Table Body */}
        <div className="max-h-[400px] overflow-y-auto">
          <Table className="min-w-full table-fixed bg-[#ffffff] dark:bg-[hsl(var(--card))]">
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} className="py-10">
                    <LoadingSpinner />
                  </TableCell>
                </TableRow>
              ) : projectName && risk.length > 0 ? (
                risk.map((risk) => {
                  const riskScore = calculateRiskScore(risk.impactLevel, risk.probabilityLevel);
                  const riskScoreColor = getRiskScoreColor(riskScore);

                  return (
                    <TableRow key={risk.riskId} className="hover:bg-[#cfe1f9] dark:hover:bg-[hsl(var(--accent))]">
                      <TableCell className={`${cellStyle} w-[15%]`}>
                        {risk.description.length > 40 ? (
                          <Tooltip placement="right" title={risk.description}>
                            <a className="cursor-pointer underline">{risk.description.substring(0, 75) + "..."}</a>
                          </Tooltip>
                        ) : risk.description}
                      </TableCell>
                      <TableCell className={`${cellStyle} w-[10%]`}>{risk.riskType}</TableCell>
                      <TableCell className={`${cellStyle} w-[5%] text-center`}>{risk.impactLevel}</TableCell>
                      <TableCell className={`${cellStyle} w-[8%] text-center`}>{risk.probabilityLevel}</TableCell>
                      <TableCell className={`${cellStyle} w-[4%] text-center ${riskScoreColor}`}>{riskScore}</TableCell>
                      <TableCell className={`${cellStyle} w-[12%]`}>
                        {risk.mitigationAction?.length > 20 ? (
                          <Tooltip title={risk.mitigationAction}>
                            <a className="cursor-pointer underline">{risk.mitigationAction.substring(0, 75) + "..."}</a>
                          </Tooltip>
                        ) : risk.mitigationAction}
                      </TableCell>
                      <TableCell className={`${cellStyle} w-[12%]`}>
                        {risk.contingencyPlan?.length > 20 ? (
                          <Tooltip title={risk.contingencyPlan}>
                            <a className="cursor-pointer underline">{risk.contingencyPlan.substring(0, 75) + "..."}</a>
                          </Tooltip>
                        ) : risk.contingencyPlan}
                      </TableCell>
                      <TableCell className={`${cellStyle} w-[12%]`}>
                        {risk.update?.length > 18 ? (
                          <Tooltip title={risk.update}>
                            <a className="cursor-pointer underline">{risk.update.substring(0, 75) + "..."}</a>
                          </Tooltip>
                        ) : risk.update}
                      </TableCell>
                      <TableCell className={`${cellStyle} w-[8%] text-center`}>
                        {getRiskStatus(risk.status)}
                      </TableCell>
                      {!isDisable && (
                        <TableCell className={`${cellStyle} w-[8%]`}>
                          <div className="flex flex-col justify-center gap-2 items-center">
                            <RiskDialog
                              risk={risk}
                              onSave={(data) => handleUpdate(risk.riskId, data)}
                              Pname={projectName}
                              Pcode={projectCode}
                              Pid={projectId}
                              trigger={
                                <Button variant="ghost" size="icon" disabled={isLoading}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                              }
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(risk.riskId)}
                              disabled={isLoading}
                            >
                              <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={10} className="p-4 text-center">
                    {projectName ? "No risks found for this project." : "Please select a project to view risks."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
