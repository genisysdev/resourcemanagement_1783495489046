import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { PartiallyAvailableEmployee } from "@/models/partially-available";

export async function exportPartiallyAvailableToExcel(
    data: PartiallyAvailableEmployee[]
) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Partially Available Resources");

    // Header row
    const headerRow = worksheet.addRow([
        "Genisys ID",
        "Employee Name",
        "Employment %",
        "Consumed Allocation %",
        "Available Capacity %",
    ]);

    headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF2563EB" }, // blue
        };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
        };
    });

    // Data rows

    data.forEach((emp, index) => {
        const row = worksheet.addRow([
            emp.genisysId,
            emp.name,
            emp.employmentPercentage,
            emp.consumedAllocation,
            emp.availableCapacity,
        ]);

        const bgColor = index % 2 === 0 ? "FFF8FAFC" : "FFFFFFFF"; // zebra

        row.eachCell((cell, colNumber) => {
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: bgColor },
            };

            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" },
            };

            if (colNumber >= 3 && colNumber <= 5) {
                cell.alignment = { horizontal: "center", vertical: "middle" };
            }
        });
    });

    // Column widths

    worksheet.columns = [
        { width: 15 },
        { width: 30 },
        { width: 15 },
        { width: 22 },
        { width: 22 },
    ];

    // Filters

    worksheet.autoFilter = {
        from: "A1",
        to: "E1",
    };

    // Download

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, "partially_available_resources.xlsx");
}
