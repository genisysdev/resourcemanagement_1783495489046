import { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { getAllocationByEmployeeId } from "@/lib/api/projectAllocation";
import { ALLOCATION_DATE_FORMAT } from "@/lib/constants";

interface AllocationDialogProps {
  employee: { genisysId: string; displayName: string };
  open: boolean;
  onClose: () => void;
}

const EmployeeAllocationDialog = ({
  employee,
  open,
  onClose,
}: AllocationDialogProps) => {
  const [allocationDetails, setAllocationDetails] = useState<any | null>(null);

  const loadEmpProjectAllocations = async () => {
    try {
      const response = await getAllocationByEmployeeId(employee.genisysId);

      setAllocationDetails(response);
    } catch (error) {
      console.error("Failed to load projects or employees:", error);
    }
  };

  useEffect(() => {
    if (employee?.genisysId) {
      loadEmpProjectAllocations();
    }
  }, [employee]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className={
          allocationDetails?.systemStatus
            ? "sm:max-w-[800px]"
            : "sm:max-w-[400px]"
        }
      >
        <DialogHeader>
          <DialogTitle>
            {employee.displayName}{" "}
            {allocationDetails?.systemStatus
              ? `: ${allocationDetails.systemStatus}`
              : ""}
          </DialogTitle>
          {allocationDetails?.assignments ? (
            <DialogTitle>Allocated Projects</DialogTitle>
          ) : (
            ""
          )}
        </DialogHeader>
        <>
          {allocationDetails?.assignments ? (
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Allocation</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocationDetails.assignments.map((allocation: any) => (
                  <TableRow key={allocation.projectName}>
                    <TableCell>{allocation.projectName}</TableCell>
                    <TableCell>{allocation.clientName}</TableCell>
                    <TableCell>
                      {format(
                        new Date(allocation.startDate),
                        ALLOCATION_DATE_FORMAT
                      )}
                    </TableCell>
                    <TableCell>
                      {format(
                        new Date(allocation.endDate),
                        ALLOCATION_DATE_FORMAT
                      )}
                    </TableCell>
                    <TableCell>{allocation.allocation}</TableCell>
                    <TableCell>{allocation.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div>100% Available</div>
          )}
        </>
        <div className="flex justify-end gap-3">
          <Button size={"sm"} onClick={onClose} color="primary">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeAllocationDialog;
