import ExcelJS from 'exceljs';
import type { StaffSummary } from '@/shared/api/types';
import { KPI_COLUMNS } from './view';

/** Downloads the given people as a formatted .xlsx file. */
export async function exportStaff(items: StaffSummary[], fileName: string) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Faculty KPI', { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.columns = [
    { header: 'Name', key: 'name', width: 26 },
    { header: 'Position', key: 'position', width: 22 },
    { header: 'Department', key: 'department', width: 22 },
    ...KPI_COLUMNS.map((c) => ({ header: c.label, key: c.key, width: 12 })),
    { header: 'Score', key: 'score', width: 10 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.addRows(items.map(({ kpis, ...m }) => ({ ...m, ...kpis })));

  const url = URL.createObjectURL(new Blob([await workbook.xlsx.writeBuffer()]));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
