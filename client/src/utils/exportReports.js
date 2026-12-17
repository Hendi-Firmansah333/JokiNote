import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MONTH_FULL_NAMES, formatRupiah } from './format';

export function exportToExcel(orders, activeYear) {
  const rows = orders.map((o, idx) => ({
    No: idx + 1,
    Nama: o.nama,
    Sekolah: o.sekolah,
    Jurusan: o.jurusan,
    Bulan: MONTH_FULL_NAMES[Number(o.bulan)] || '-',
    Tahun: o.tahun,
    Harga: Number(o.harga) || 0,
    Status: o.status,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 28 },
    { wch: 18 },
    { wch: 12 },
    { wch: 8 },
    { wch: 14 },
    { wch: 14 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Laporan ${activeYear}`);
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
