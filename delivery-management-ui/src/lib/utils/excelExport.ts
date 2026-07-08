import * as XLSX from "xlsx";
import { format } from "date-fns";
import {getProjectRole} from "@/lib/utils/projectUtils";
import { REPORT_DATE_FORMAT } from "@/lib/constants";

const sanitizeSheetName = (sheetName: string) => {
  return sheetName.replace(/[\\/:*?"<>|[\]]/g, '_');
};

export const exportToExcel = (columns: any[], data: any[], ReportName: string) => {
  const sanitizedSheetName = sanitizeSheetName(ReportName);

  const formattedData = data.map((item: any) => {
    let rowData: any = {};
    
    columns.forEach((column) => {
        rowData[column.title] = 
        column.title === "Employee" ? `${item.displayName} (${item.genisysId})` :
        column.title === "Email" ? `${item.emailId}` :
        column.title === "office Location" ? `${item.officeLocation}}` :
        column.title === "Project" ? `${item.prjName} (${item.prjCode})}` :
        column.title === "Project Role" ? getProjectRole(item.prjRole) :
        column.title === "Billable" ? (item.billable)? "Billable":"Non Billable" :
        column.title === "Office Location" ? item.officeLocation:
        column.title === "Joining Date" ? format(new Date(item.joiningDate), REPORT_DATE_FORMAT) :
        column.title === "Termination Date" ? (item.terminationDate) ? format(new Date(item.terminationDate), REPORT_DATE_FORMAT):"NA":
        column.title === "Start Date" ? format(new Date(item.startDate), REPORT_DATE_FORMAT) :
        column.title === "End Date" ? format(new Date(item.endDate), REPORT_DATE_FORMAT) :
        item.hasOwnProperty(column.dataIndex) ? item[column.dataIndex] :
        (console.log(`Missing field for column: ${column.dataIndex}`), "");
    });
    return rowData;
  });

  if (formattedData.length === 0) {
    console.log("Error: No valid data to export.");
    return;
  }

  const wb = XLSX.utils.book_new();
  const wsData = XLSX.utils.json_to_sheet(formattedData);

  wsData["!cols"] = columns.map((col) => ({
    wch: Math.max(col.title.length, ...formattedData.map((row) => (row[col.title]?.length || 0))) + 2,
  }));
  XLSX.utils.book_append_sheet(wb, wsData, sanitizedSheetName);
  XLSX.writeFile(wb, `${ReportName}_${format(new Date(),"dd_MMM_yyyy")}.xlsx`);
};