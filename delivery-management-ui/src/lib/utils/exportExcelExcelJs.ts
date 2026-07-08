import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { addDays, parse } from 'date-fns';

type Column = {
  title: string;
  dataIndex: string;
  key: string;
  render?: (text: any, record?: any, index?: number) => any;
};

const hexToArgb = (hex: string) => {
  return 'FF' + hex.replace('#', '');  // Convert hex to argb (with full opacity)
};

export async function exportToExcelWithExcelJS(
  columns: Column[],
  data: any[],
  filename: string
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');

  // Add header row titles
  const headerTitles = columns.map((col) => col.title);
  const headerRow = worksheet.addRow(headerTitles);

  // Style header row
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0070C0' }, // Blue background
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thick' },
      left: { style: 'thick' },
      bottom: { style: 'thick' },
      right: { style: 'thick' },
    };
  });

  // Add data rows
  data.forEach((record, rowIndex) => {
    const rowData = columns.map((col) => {
      const rawValue = record[col.dataIndex];
      if (col.render) {
        if (filename.toLocaleLowerCase().includes('sd') && col.key.toLowerCase().includes("date")) {
          let date = null;
          if (rawValue !== "N/A"){
            const parsedDate = parse(rawValue, 'dd/MM/yyyy', new Date());
            date = addDays(parsedDate, 1);;
          }
          return date ? date : rawValue;
        }
        if (col.key.toLocaleLowerCase() === 'genisysid' && !filename.toLocaleLowerCase().includes('sd')) {
          const genisysId: any = record['genisysId'];
          const displayName: string = record['displayName'];
          console.log('exceljs ', genisysId);

          return `${displayName ?? ''} ${genisysId ?? ''}`;
        }
        if (col.key.toLowerCase().includes("genisysid")) {
          return rawValue;
        }
        else
          return col.render(rawValue, record, rowIndex);
      }
      return rawValue ?? '';
    });

    const row = worksheet.addRow(rowData);

    row.eachCell(cell => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: hexToArgb('#fffffa') }, // Light yellow background
      };
      cell.border = {
        top: { style: 'thick' },
        left: { style: 'thick' },
        bottom: { style: 'thick' },
        right: { style: 'thick' },
      };
    });
  });

  // Auto-adjust columns width
  worksheet.columns.forEach((column) => {
    let maxLength = 10;
    if (typeof column.eachCell === 'function') {
      column.eachCell({ includeEmpty: true }, (cell) => {
        const cellValue = cell.value ? cell.value.toString() : '';
        if (cellValue.length > maxLength) {
          maxLength = cellValue.length;
        }
      });
    }
    column.width = maxLength + 2;
  });

  // Apply filters to header row
  worksheet.autoFilter = {
    from: 'A1', // Start from the first column (A1)
    to: `${String.fromCharCode(64 + columns.length)}1`, // End at the last column (e.g., C1 for 3 columns)
  };

  function getTimestampForFilename() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}_${hours}:${minutes}:${seconds}`;
  }

  const timeStamp = getTimestampForFilename();

  // Generate Excel file and save it
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(blob, `${filename}_${timeStamp}.xlsx`);
}
