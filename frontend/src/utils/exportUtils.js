import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const safeText = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') return value.trim() || fallback;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return String(value);
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(4) : '0.0000';
};

const escapeCsvValue = (value) => {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

const downloadBlob = (content, filename, mimeType) => {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 0);
};

const normalizeReport = (report) => {
  const device = report?.device ?? {};
  const user = device?.user ?? {};

  return {
    id: safeText(report?.id ?? '', ''),
    ownerName: safeText(user?.name ?? device?.ownerName ?? '', ''),
    deviceName: safeText(device?.deviceName ?? '', ''),
    deviceType: safeText(device?.deviceType ?? '', ''),
    generatedDate: safeText(report?.generatedDate ?? report?.createdAt ?? '', ''),
    dailyUsage: toNumber(report?.dailyUsage),
    weeklyUsage: toNumber(report?.weeklyUsage),
    monthlyUsage: toNumber(report?.monthlyUsage),
  };
};

export const exportReportsToCSV = (reports, filename = 'energy-report.csv') => {
  const rows = reports.map((report) => {
    const item = normalizeReport(report);
    return [
      item.id,
      item.ownerName,
      item.deviceName,
      item.deviceType,
      item.generatedDate,
      formatNumber(item.dailyUsage),
      formatNumber(item.weeklyUsage),
      formatNumber(item.monthlyUsage),
    ];
  });

  const header = ['Report ID', 'Owner', 'Device Name', 'Type', 'Generated Date', 'Daily Usage (kWh)', 'Weekly Usage (kWh)', 'Monthly Usage (kWh)'];
  const lines = [header.join(',')];
  rows.forEach((row) => lines.push(row.map((value) => escapeCsvValue(value)).join(',')));

  downloadBlob(lines.join('\r\n'), filename, 'text/csv;charset=utf-8;');
};

export const exportReportsToExcel = (reports, filename = 'energy-report.xls') => {
  const rows = reports.map((report) => {
    const item = normalizeReport(report);
    return [
      item.id,
      item.ownerName,
      item.deviceName,
      item.deviceType,
      item.generatedDate,
      formatNumber(item.dailyUsage),
      formatNumber(item.weeklyUsage),
      formatNumber(item.monthlyUsage),
    ];
  });

  const header = ['Report ID', 'Owner', 'Device Name', 'Type', 'Generated Date', 'Daily Usage (kWh)', 'Weekly Usage (kWh)', 'Monthly Usage (kWh)'];
  const lines = [header.join('\t')];
  rows.forEach((row) => lines.push(row.join('\t')));

  downloadBlob(lines.join('\r\n'), filename, 'application/vnd.ms-excel;charset=utf-8');
};

export const exportReportsToPDF = (reports, filename = 'energy-report.pdf', title = 'EnergyPulse Report', subtitle = 'Generated report') => {
  const doc = new jsPDF();
  doc.setFont('helvetica');
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(subtitle, 14, 28);

  const tableColumn = ['Report ID', 'Owner', 'Device Name', 'Type', 'Date', 'Daily (kWh)', 'Weekly (kWh)', 'Monthly (kWh)'];
  const tableRows = reports.map((report) => {
    const item = normalizeReport(report);
    return [
      safeText(item.id),
      safeText(item.ownerName),
      safeText(item.deviceName),
      safeText(item.deviceType),
      safeText(item.generatedDate),
      formatNumber(item.dailyUsage),
      formatNumber(item.weeklyUsage),
      formatNumber(item.monthlyUsage),
    ];
  });

  const tableOptions = {
    head: [tableColumn],
    body: tableRows,
    startY: 35,
    theme: 'grid',
    headStyles: { fillColor: [34, 197, 94] },
  };

  if (typeof doc.autoTable === 'function') {
    doc.autoTable(tableOptions);
  } else if (typeof autoTable === 'function') {
    autoTable(doc, tableOptions);
  } else {
    let y = 35;
    doc.setFontSize(10);
    tableColumn.forEach((column, index) => {
      doc.text(column, 14 + index * 28, y);
    });
    y += 8;
    tableRows.forEach((row) => {
      row.forEach((value, index) => {
        doc.text(String(value), 14 + index * 28, y);
      });
      y += 6;
    });
  }

  const pdfBlob = doc.output('blob');
  downloadBlob(pdfBlob, filename, 'application/pdf');
};
