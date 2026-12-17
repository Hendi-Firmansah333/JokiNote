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

function makeCardCellStyle({ bg, color, borderColor, sz, bold = false, italic = false, edge = 'middle' }) {
  const side = { style: 'medium', color: { rgb: borderColor } };
  const border = {
    left: side,
    right: side,
    ...(edge === 'top' ? { top: side } : {}),
    ...(edge === 'bottom' ? { bottom: side } : {}),
  };
  return {
    font: { name: 'Calibri', sz, bold, italic, color: { rgb: color } },
    fill: { fgColor: { rgb: bg } },
    alignment: { vertical: 'center', horizontal: 'center' },
    border,
  };
}

export function exportToExcel(orders, activeYear) {
  const totalAmount = orders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const paidOrders = orders.filter((o) => o.status === 'Lunas');
  const unpaidOrders = orders.filter((o) => o.status !== 'Lunas');
  const paidAmount = paidOrders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;
  const paidPct = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;
  const unpaidPct = totalAmount > 0 ? Math.round((unpaidAmount / totalAmount) * 100) : 0;

  const titleStyle = {
    font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: '1E3A8A' } },
    fill: { fgColor: { rgb: 'EFF6FF' } },
    alignment: { vertical: 'center', horizontal: 'center' },
  };

  const headerStyle = {
    font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
    fill: { fgColor: { rgb: '1D4ED8' } },
    alignment: { vertical: 'center', horizontal: 'center' },
    border: BORDER_THIN,
  };

  // Card styles (Total = Blue, Lunas = Emerald, Belum Lunas = Amber/Rose)
  const card1Top = makeCardCellStyle({ bg: 'EFF6FF', color: '1E40AF', borderColor: '93C5FD', sz: 9.5, bold: true, edge: 'top' });
  const card1Mid = {
    ...makeCardCellStyle({ bg: 'EFF6FF', color: '0F172A', borderColor: '93C5FD', sz: 14, bold: true, edge: 'middle' }),
    numFmt: '"Rp" #,##0',
  };
  const card1Bot = makeCardCellStyle({ bg: 'EFF6FF', color: '475569', borderColor: '93C5FD', sz: 9.5, italic: true, edge: 'bottom' });

  const card2Top = makeCardCellStyle({ bg: 'ECFDF5', color: '065F46', borderColor: '6EE7B7', sz: 9.5, bold: true, edge: 'top' });
  const card2Mid = {
    ...makeCardCellStyle({ bg: 'ECFDF5', color: '047857', borderColor: '6EE7B7', sz: 14, bold: true, edge: 'middle' }),
    numFmt: '"Rp" #,##0',
  };
  const card2Bot = makeCardCellStyle({ bg: 'ECFDF5', color: '065F46', borderColor: '6EE7B7', sz: 9.5, italic: true, edge: 'bottom' });

  const card3Top = makeCardCellStyle({ bg: 'FFFBEB', color: '92400E', borderColor: 'FCD34D', sz: 9.5, bold: true, edge: 'top' });
  const card3Mid = {
    ...makeCardCellStyle({ bg: 'FFFBEB', color: 'B45309', borderColor: 'FCD34D', sz: 14, bold: true, edge: 'middle' }),
    numFmt: '"Rp" #,##0',
  };
  const card3Bot = makeCardCellStyle({ bg: 'FFFBEB', color: '92400E', borderColor: 'FCD34D', sz: 9.5, italic: true, edge: 'bottom' });

  const aoa = [
    // Row 1 (idx 0): Title
    [{ v: `DATA JOKI LAPORAN TAHUN ${activeYear}`, s: titleStyle }],
    // Row 2 (idx 1): Spacer
    [],
    // Row 3 (idx 2): Card Labels
    [
      { v: 'TOTAL NILAI ORDER', s: card1Top },
      { v: '', s: card1Top },
      { v: '', s: card1Top },
      { v: 'SUDAH LUNAS', s: card2Top },
      { v: '', s: card2Top },
      { v: 'BELUM LUNAS', s: card3Top },
      { v: '', s: card3Top },
      { v: '', s: card3Top },
    ],
    // Row 4 (idx 3): Card Values
    [
      { v: totalAmount, t: 'n', s: card1Mid },
      { v: '', s: card1Mid },
      { v: '', s: card1Mid },
      { v: paidAmount, t: 'n', s: card2Mid },
      { v: '', s: card2Mid },
      { v: unpaidAmount, t: 'n', s: card3Mid },
      { v: '', s: card3Mid },
      { v: '', s: card3Mid },
    ],
    // Row 5 (idx 4): Card Subtitles
    [
      { v: `${orders.length} Order Tahun ${activeYear}`, s: card1Bot },
      { v: '', s: card1Bot },
      { v: '', s: card1Bot },
      { v: `${paidOrders.length} Order (${paidPct}%)`, s: card2Bot },
      { v: '', s: card2Bot },
      { v: `${unpaidOrders.length} Order (${unpaidPct}%)`, s: card3Bot },
      { v: '', s: card3Bot },
      { v: '', s: card3Bot },
    ],
    // Row 6 (idx 5): Spacer
    [],
    // Row 7 (idx 6): Table Header
    ['No', 'Nama Klien', 'Sekolah / Kampus', 'Jurusan', 'Bulan', 'Tahun', 'Harga', 'Keterangan'].map((h) => ({
      v: h,
      s: headerStyle,
    })),
  ];

  const headerRowNumber = 7;
  const startDataRow = 8;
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
    // Card 1: A3:C5
    { s: { r: 2, c: 0 }, e: { r: 2, c: 2 } },
    { s: { r: 3, c: 0 }, e: { r: 3, c: 2 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 2 } },
    // Card 2: D3:E5
    { s: { r: 2, c: 3 }, e: { r: 2, c: 4 } },
    { s: { r: 3, c: 3 }, e: { r: 3, c: 4 } },
    { s: { r: 4, c: 3 }, e: { r: 4, c: 4 } },
    // Card 3: F3:H5
    { s: { r: 2, c: 5 }, e: { r: 2, c: 7 } },
    { s: { r: 3, c: 5 }, e: { r: 3, c: 7 } },
    { s: { r: 4, c: 5 }, e: { r: 4, c: 7 } },
    // Total Row
    { s: { r: totalRowIdx, c: 0 }, e: { r: totalRowIdx, c: 5 } },
  ];
  sheet['!cols'] = [
    { wch: 9 },
    { wch: 24 },
    { wch: 30 },
    { wch: 18 },
    { wch: 14 },
    { wch: 10 },
    { wch: 16 },
    { wch: 16 },
  ];
  sheet['!rows'] = [
    { hpt: 28 },
    { hpt: 8 },
    { hpt: 18 },
    { hpt: 24 },
    { hpt: 18 },
    { hpt: 10 },
    { hpt: 24 },
    ...orders.map(() => ({ hpt: 20 })),
    { hpt: 24 },
  ];
  sheet['!autofilter'] = { ref: `A${headerRowNumber}:H${Math.max(headerRowNumber, endDataRow)}` };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, `Laporan ${activeYear}`);
  XLSX.writeFile(workbook, `JokiNote-Laporan-${activeYear}.xlsx`);
}

export function exportToPDF(orders, activeYear) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  const contentWidth = pageWidth - marginX * 2;

  const totalAmount = orders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const paidOrders = orders.filter((o) => o.status === 'Lunas');
  const unpaidOrders = orders.filter((o) => o.status !== 'Lunas');
  const paidAmount = paidOrders.reduce((acc, o) => acc + (Number(o.harga) || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;
  const paidPct = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;
  const unpaidPct = totalAmount > 0 ? Math.round((unpaidAmount / totalAmount) * 100) : 0;

  // Header Accent & Title
  doc.setFillColor(29, 78, 216);
  doc.roundedRect(marginX, 32, 6, 30, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(`JokiNote — Laporan Jasa Joki (${activeYear})`, marginX + 14, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const printedAt = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  doc.text(`Ringkasan Omzet & Data Order  •  Dicetak ${printedAt}`, marginX + 14, 61);

  // 3 Statistic Cards
  const cardGap = 12;
  const cardWidth = (contentWidth - cardGap * 2) / 3;
  const cardY = 76;
  const cardH = 58;

  const statCards = [
    {
      label: 'TOTAL NILAI ORDER',
      value: formatRupiah(totalAmount),
      sub: `${orders.length} order tahun ${activeYear}`,
      bg: [239, 246, 255],
      border: [147, 197, 253],
      labelColor: [30, 64, 175],
      valColor: [15, 23, 42],
    },
    {
      label: 'SUDAH LUNAS',
      value: formatRupiah(paidAmount),
      sub: `${paidOrders.length} order (${paidPct}%)`,
      bg: [236, 253, 245],
      border: [110, 231, 183],
      labelColor: [6, 95, 70],
      valColor: [4, 120, 87],
    },
    {
      label: 'BELUM LUNAS',
      value: formatRupiah(unpaidAmount),
      sub: `${unpaidOrders.length} order (${unpaidPct}%)`,
      bg: [255, 251, 235],
      border: [252, 211, 77],
      labelColor: [146, 64, 14],
      valColor: [180, 83, 9],
    },
  ];

  statCards.forEach((card, idx) => {
    const x = marginX + idx * (cardWidth + cardGap);
    doc.setFillColor(...card.bg);
    doc.setDrawColor(...card.border);
    doc.setLineWidth(1);
    doc.roundedRect(x, cardY, cardWidth, cardH, 8, 8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...card.labelColor);
    doc.text(card.label, x + 12, cardY + 17);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...card.valColor);
    doc.text(card.value, x + 12, cardY + 36);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(card.sub, x + 12, cardY + 50);
  });

  // Table
  autoTable(doc, {
    startY: cardY + cardH + 16,
    margin: { left: marginX, right: marginX },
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
    foot: [['', 'TOTAL KESELURUHAN', '', '', '', formatRupiah(totalAmount), `${orders.length} Order`]],
    styles: {
      fontSize: 9,
      cellPadding: 7,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [239, 246, 255],
      textColor: [30, 58, 138],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 34 },
      4: { halign: 'center' },
      5: { halign: 'right' },
      6: { halign: 'center' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 6) {
        const isPaid = data.cell.raw === 'Lunas';
        data.cell.styles.fillColor = isPaid ? [220, 252, 231] : [254, 226, 226];
        data.cell.styles.textColor = isPaid ? [22, 101, 52] : [153, 27, 27];
        data.cell.styles.fontStyle = 'bold';
      }
      if (data.section === 'foot' && data.column.index === 5) {
        data.cell.styles.halign = 'right';
      }
      if (data.section === 'foot' && data.column.index === 6) {
        data.cell.styles.halign = 'center';
      }
    },
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `JokiNote  •  Halaman ${data.pageNumber} dari ${pageCount}`,
        pageWidth - marginX,
        doc.internal.pageSize.getHeight() - 20,
        { align: 'right' }
      );
    },
  });

  doc.save(`JokiNote-Laporan-${activeYear}.pdf`);
}
