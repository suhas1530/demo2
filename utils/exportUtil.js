const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

async function exportToExcel(res, data, columns, sheetName = 'Export') {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = columns.map((c) => ({ header: c.header, key: c.key, width: c.width || 20 }));
  data.forEach((row) => sheet.addRow(row));
  sheet.getRow(1).font = { bold: true };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${sheetName}.xlsx`);
  await workbook.xlsx.write(res);
  res.end();
}

function exportToPDF(res, data, columns, title = 'Export') {
  const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${title}.pdf`);
  doc.pipe(res);

  doc.fontSize(16).text(title, { align: 'center' });
  doc.moveDown();

  const colWidth = (doc.page.width - 60) / columns.length;
  let y = doc.y;

  doc.fontSize(9).font('Helvetica-Bold');
  columns.forEach((c, i) => {
    doc.text(String(c.header), 30 + i * colWidth, y, { width: colWidth });
  });
  y += 18;
  doc.font('Helvetica');

  data.forEach((row) => {
    if (y > doc.page.height - 50) {
      doc.addPage();
      y = 30;
    }
    columns.forEach((c, i) => {
      const val = row[c.key] !== undefined && row[c.key] !== null ? String(row[c.key]) : '';
      doc.text(val, 30 + i * colWidth, y, { width: colWidth });
    });
    y += 16;
  });

  doc.end();
}

module.exports = { exportToExcel, exportToPDF };
