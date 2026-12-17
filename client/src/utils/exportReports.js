import XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MONTH_FULL_NAMES, formatRupiah } from './format';

const BORDER_THIN = {
  top: { style: 'thin', color: { rgb: 'CBD5E1' } },
  bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
  left: { style: 'thin', color: { rgb: 'CBD5E1' } },
  right: { style: 'thin', color: { rgb: 'CBD5E1' } },
};

const BORDER_TOTAL = {
  top: { style: 'medium', color: { rgb: '1D4ED8' } },
  bottom: { style: 'medium', color: { rgb: '1D4ED8' } },
  left: { style: 'thin', color: { rgb: 'CBD5E1' } },
  right: { style: 'thin', color: { rgb: 'CBD5E1' } },
};

export function exportToExcel(orders, activeYear) {
  const totalAmount = orders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const paidAmount = orders
    .filter((o) => o.status === 'Lunas')
    .reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

  const titleStyle = {
    font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: '1E3A8A' } },
    fill: { fgColor: { rgb: 'EFF6FF' } },
    alignment: { vertical: 'center', horizontal: 'center' },
  };

  const summaryStyle = {
    font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '475569' } },
    fill: { fgColor: { rgb: 'F8FAFC' } },
    alignment: { vertical: 'center', horizontal: 'center' },
  };

  const headerStyle = {
    font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
    fill: { fgColor: { rgb: '1D4ED8' } },
    alignment: { vertical: 'center', horizontal: 'center' },
    border: BORDER_THIN,
  };

  const aoa = [
    [{ v: `DATA JOKI LAPORAN TAHUN ${activeYear}`, s: titleStyle }],
    [
      {
        v: `Total: ${orders.length} Order   |   Total Omzet: ${formatRupiah(totalAmount)}   |   Lunas: ${formatRupiah(paidAmount)}   |   Belum Lunas: ${formatRupiah(unpaidAmount)}`,
        s: summaryStyle,
      },
    ],
    [],
    ['No', 'Nama Klien', 'Sekolah / Kampus', 'Jurusan', 'Bulan', 'Tahun', 'Harga', 'Keterangan'].map((h) => ({
      v: h,
      s: headerStyle,
    })),
  ];

  const startDataRow = 5;
  orders.forEach((o, idx) => {
    const isPaid = o.status === 'Lunas';
    const rowBg = idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';

    const baseCell = (horizontal = 'left') => ({
      font: { name: 'Calibri', sz: 10.5, color: { rgb: '0F172A' } },
      fill: { fgColor: { rgb: rowBg } },
      alignment: { vertical: 'center', horizontal },
      border: BORDER_THIN,
    });

    const statusStyle = {
      font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: isPaid ? '166534' : '991B1B' } },
      fill: { fgColor: { rgb: isPaid ? 'DCFCE7' : 'FEE2E2' } },
      alignment: { vertical: 'center', horizontal: 'center' },
      border: BORDER_THIN,
    };

    aoa.push([
      { v: idx + 1, t: 'n', s: baseCell('center') },
      { v: o.nama, s: baseCell('left') },
      { v: o.sekolah, s: baseCell('left') },
      { v: o.jurusan, s: baseCell('left') },
      { v: MONTH_FULL_NAMES[Number(o.bulan)] || '-', s: baseCell('center') },
      { v: Number(o.tahun), t: 'n', s: baseCell('center') },
      { v: Number(o.harga) || 0, t: 'n', s: { ...baseCell('right'), numFmt: '"Rp" #,##0' } },
      { v: o.status, s: statusStyle },
    ]);
  });

  const endDataRow = startDataRow + orders.length - 1;
  const totalRowIdx = aoa.length;
  const totalRowStyle = (horizontal = 'right') => ({
    font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '1E3A8A' } },
    fill: { fgColor: { rgb: 'EFF6FF' } },
    alignment: { vertical: 'center', horizontal },
    border: BORDER_TOTAL,
  });

  aoa.push([
    { v: 'TOTAL KESELURUHAN', s: totalRowStyle('right') },
    { v: '', s: totalRowStyle('right') },
    { v: '', s: totalRowStyle('right') },
    { v: '', s: totalRowStyle('right') },
    { v: '', s: totalRowStyle('right') },
    { v: '', s: totalRowStyle('right') },
    orders.length > 0
      ? {
          v: totalAmount,
          t: 'n',
          f: `SUM(G${startDataRow}:G${endDataRow})`,
          s: { ...totalRowStyle('right'), numFmt: '"Rp" #,##0' },
        }
      : { v: 0, t: 'n', s: { ...totalRowStyle('right'), numFmt: '"Rp" #,##0' } },
    { v: `${orders.length} Order`, s: totalRowStyle('center') },
  ]);

  const sheet = XLSX.utils.aoa_to_sheet(aoa);
  sheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
    { s: { r: totalRowIdx, c: 0 }, e: { r: totalRowIdx, c: 5 } },
  ];
  sheet['!cols'] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 30 },
    { wch: 18 },
    { wch: 14 },
    { wch: 9 },
    { wch: 16 },
    { wch: 16 },
  ];
  sheet['!rows'] = [
    { hpt: 28 },
    { hpt: 20 },
    { hpt: 8 },
    { hpt: 24 },
    ...orders.map(() => ({ hpt: 20 })),
    { hpt: 24 },
  ];
  sheet['!autofilter'] = { ref: `A4:H${Math.max(4, endDataRow)}` };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, `Laporan ${activeYear}`);
  XLSX.writeFile(workbook, `JokiNote-Laporan-${activeYear}.xlsx`);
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
