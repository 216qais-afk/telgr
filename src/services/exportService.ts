import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

export function generateExcelFile(transactions: any[], fileName: string): string {
  const data = transactions.map((t) => ({
    'الرقم التسلسلي': t.sequential_number,
    'النوع': t.transaction_type,
    'التاريخ': new Date(t.date).toLocaleDateString('ar-SA'),
    'الموضوع': t.subject,
    'الجهة': t.related_entity || '-',
    'البيان': t.description || '-',
    'الحالة': t.status,
    'الملاحظات': t.notes || '-',
    'تاريخ الإنشاء': new Date(t.created_at).toLocaleDateString('ar-SA'),
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'المعاملات');

  const filePath = path.join('/tmp', fileName);
  XLSX.writeFile(wb, filePath);

  return filePath;
}

export function generateExcelByType(transactions: any[], type: string): string {
  const filtered = transactions.filter((t) => t.transaction_type === type);
  const fileName = `${type}_${Date.now()}.xlsx`;
  return generateExcelFile(filtered, fileName);
}
