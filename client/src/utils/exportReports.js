import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MONTH_FULL_NAMES, formatRupiah } from './format';

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

export async function exportToExcel(orders, activeYear) {
  const mod = await import('exceljs/dist/exceljs.min.js');
  const ExcelJS = mod?.default?.Workbook ? mod.default : mod?.Workbook ? mod : window.ExcelJS;
  if (!ExcelJS?.Workbook) {
    throw new Error('Gagal memuat modul ExcelJS di browser.');
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'JokiNote';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(`Laporan ${activeYear}`, {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  const totalAmount = orders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const paidAmount = orders
    .filter((o) => o.status === 'Lunas')
    .reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

  // Row 1: Title Banner
  sheet.mergeCells('A1:H1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `DATA JOKI LAPORAN TAHUN ${activeYear}`;
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF1E3A8A' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(1).height = 30;

  // Row 2: Summary Banner
  sheet.mergeCells('A2:H2');
  const summaryCell = sheet.getCell('A2');
  summaryCell.value = `Total: ${orders.length} Order   |   Total Omzet: ${formatRupiah(totalAmount)}   |   Lunas: ${formatRupiah(paidAmount)}   |   Belum Lunas: ${formatRupiah(unpaidAmount)}`;
  summaryCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF475569' } };
  summaryCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
  summaryCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(2).height = 22;

  // Row 3: Spacer
  sheet.getRow(3).height = 8;

  // Row 4: Table Header
  const headers = ['No', 'Nama Klien', 'Sekolah / Kampus', 'Jurusan', 'Bulan', 'Tahun', 'Harga', 'Keterangan'];
  const headerRow = sheet.getRow(4);
  headerRow.values = headers;
  headerRow.height = 26;

  headerRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = THIN_BORDER;
  });

  // Column Widths
  sheet.columns = [
    { width: 6 },
    { width: 24 },
    { width: 30 },
    { width: 18 },
    { width: 14 },
    { width: 10 },
    { width: 16 },
    { width: 16 },
  ];

  // AutoFilter on header row
  sheet.autoFilter = 'A4:H4';

  // Data Rows
  const startDataRow = 5;
  orders.forEach((o, idx) => {
    const rowNumber = startDataRow + idx;
    const row = sheet.getRow(rowNumber);
    const isPaid = o.status === 'Lunas';
    const isEven = idx % 2 === 1;

    row.values = [
      idx + 1,
      o.nama,
      o.sekolah,
      o.jurusan,
      MONTH_FULL_NAMES[Number(o.bulan)] || '-',
      Number(o.tahun),
      Number(o.harga) || 0,
      o.status,
    ];
    row.height = 22;

    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10.5, color: { argb: 'FF0F172A' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isEven ? 'FFF8FAFC' : 'FFFFFFFF' },
      };
      cell.border = THIN_BORDER;

      if (colNumber === 1 || colNumber === 5 || colNumber === 6) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 7) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
        cell.numFmt = '"Rp" #,##0';
      } else if (colNumber === 8) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.font = {
          name: 'Calibri',
          size: 10.5,
          bold: true,
          color: { argb: isPaid ? 'FF166534' : 'FF991B1B' },
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isPaid ? 'FFDCFCE7' : 'FFFEE2E2' },
        };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    });
  });

  // Total Row
  const endDataRow = startDataRow + orders.length - 1;
  const totalRowNum = endDataRow + 1;
  sheet.mergeCells(`A${totalRowNum}:F${totalRowNum}`);
  const totalRow = sheet.getRow(totalRowNum);
  totalRow.height = 25;

  const totalLabelCell = sheet.getCell(`A${totalRowNum}`);
  totalLabelCell.value = 'TOTAL KESELURUHAN';
  totalLabelCell.alignment = { vertical: 'middle', horizontal: 'right' };

  const totalSumCell = sheet.getCell(`G${totalRowNum}`);
  totalSumCell.value = orders.length > 0 ? { formula: `SUM(G${startDataRow}:G${endDataRow})` } : 0;
  totalSumCell.numFmt = '"Rp" #,##0';
  totalSumCell.alignment = { vertical: 'middle', horizontal: 'right' };

  const totalCountCell = sheet.getCell(`H${totalRowNum}`);
  totalCountCell.value = `${orders.length} Order`;
  totalCountCell.alignment = { vertical: 'middle', horizontal: 'center' };

  for (let col = 1; col <= 8; col += 1) {
    const cell = totalRow.getCell(col);
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF1E3A8A' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
    cell.border = {
      top: { style: 'medium', color: { argb: 'FF1D4ED8' } },
      bottom: { style: 'medium', color: { argb: 'FF1D4ED8' } },
      left: THIN_BORDER.left,
      right: THIN_BORDER.right,
    };
  }

  // Trigger browser download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `JokiNote-Laporan-${activeYear}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToPDF(orders, activeYear) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`JokiNote — Laporan Jasa Joki (${activeYear})`, 40, 42);

  const totalAmount = orders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const paidAmount = orders
    .filter((o) => o.status === 'Lunas')
    .reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Total: ${orders.length} order (${formatRupiah(totalAmount)})  |  Lunas: ${formatRupiah(paidAmount)}  |  Belum Lunas: ${formatRupiah(unpaidAmount)}`,
    40,
    62
  );

  autoTable(doc, {
    startY: 78,
    head: [['No', 'Nama Klien', 'Sekolah / Kampus', 'Jurusan', 'Bulan', 'Harga', 'Status']],
    body: orders.map((o, idx) => [
      idx + 1,
      o.nama,
      o.sekolah,
      o.jurusan,
      MONTH_FULL_NAMES[Number(o.bulan)] || '-',
      formatRupiah(o.harga),
      o.status,
    ]),
    styles: {
      fontSize: 9,
      cellPadding: 6,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  doc.save(`JokiNote-Laporan-${activeYear}.pdf`);
}
