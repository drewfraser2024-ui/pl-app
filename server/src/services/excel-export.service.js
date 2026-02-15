const ExcelJS = require('exceljs');

async function generatePLExcel(plStatement, transactions) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'P&L App';
  workbook.created = new Date();

  // --- Sheet 1: P&L Summary ---
  const summarySheet = workbook.addWorksheet('P&L Statement');

  const sectionStyle = {
    font: { bold: true, size: 11, color: { argb: 'FF1A5276' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD4E6F1' } },
  };
  const totalStyle = {
    font: { bold: true, size: 11 },
    border: { top: { style: 'thin' }, bottom: { style: 'double' } },
  };
  const currencyFormat = '$#,##0.00';

  summarySheet.getColumn(1).width = 35;
  summarySheet.getColumn(2).width = 18;

  summarySheet.mergeCells('A1:B1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'Profit & Loss Statement';
  titleCell.font = { bold: true, size: 16 };
  titleCell.alignment = { horizontal: 'center' };

  summarySheet.getCell('A2').value = `Generated: ${new Date().toLocaleDateString()}`;
  summarySheet.getCell('A2').font = { size: 9, color: { argb: 'FF999999' } };

  let row = 4;

  function addLine(label, amount, style = {}) {
    const r = summarySheet.getRow(row);
    r.getCell(1).value = label;
    if (amount !== null && amount !== undefined) {
      r.getCell(2).value = amount;
      r.getCell(2).numFmt = currencyFormat;
    }
    if (style.font) r.getCell(1).font = style.font;
    if (style.fill) {
      r.getCell(1).fill = style.fill;
      r.getCell(2).fill = style.fill;
    }
    if (style.font) r.getCell(2).font = style.font;
    if (style.border) {
      r.getCell(1).border = style.border;
      r.getCell(2).border = style.border;
    }
    row++;
  }

  // Revenue
  addLine('REVENUE', null, sectionStyle);
  addLine('  Sales / Revenue', plStatement.revenue.total);
  addLine('Total Revenue', plStatement.revenue.total, totalStyle);
  row++;

  // COGS
  addLine('COST OF GOODS SOLD', null, sectionStyle);
  addLine('  Cost of Goods Sold', plStatement.cogs.total);
  addLine('Total COGS', plStatement.cogs.total, totalStyle);
  row++;

  // Gross Profit
  const gpColor = plStatement.grossProfit >= 0 ? 'FF006600' : 'FFCC0000';
  addLine('GROSS PROFIT', plStatement.grossProfit, {
    font: { bold: true, size: 12, color: { argb: gpColor } },
    border: { top: { style: 'thin' }, bottom: { style: 'thin' } },
  });
  const marginRow = summarySheet.getRow(row);
  marginRow.getCell(1).value = '  Gross Margin';
  marginRow.getCell(2).value = plStatement.grossMargin / 100;
  marginRow.getCell(2).numFmt = '0.0%';
  marginRow.getCell(1).font = { italic: true, color: { argb: 'FF666666' } };
  marginRow.getCell(2).font = { italic: true, color: { argb: 'FF666666' } };
  row += 2;

  // Operating Expenses
  addLine('OPERATING EXPENSES', null, sectionStyle);
  const opex = plStatement.operatingExpenses.byCategory;
  for (const [catId, catData] of Object.entries(opex)) {
    if (catData.total > 0) {
      addLine(`  ${catData.label}`, catData.total);
    }
  }
  addLine('Total Operating Expenses', plStatement.operatingExpenses.total, totalStyle);
  row++;

  // Net Income
  const niColor = plStatement.netIncome >= 0 ? 'FF006600' : 'FFCC0000';
  addLine('NET INCOME', plStatement.netIncome, {
    font: { bold: true, size: 13, color: { argb: niColor } },
    border: { top: { style: 'double' }, bottom: { style: 'double' } },
  });
  const netMarginRow = summarySheet.getRow(row);
  netMarginRow.getCell(1).value = '  Net Margin';
  netMarginRow.getCell(2).value = plStatement.netMargin / 100;
  netMarginRow.getCell(2).numFmt = '0.0%';
  netMarginRow.getCell(1).font = { italic: true, color: { argb: 'FF666666' } };
  netMarginRow.getCell(2).font = { italic: true, color: { argb: 'FF666666' } };

  // --- Sheet 2: Transaction Detail ---
  const detailSheet = workbook.addWorksheet('Transaction Detail');
  detailSheet.columns = [
    { header: 'ID', key: 'id', width: 8 },
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Description', key: 'description', width: 40 },
    { header: 'Amount', key: 'amount', width: 15 },
    { header: 'Type', key: 'type', width: 12 },
    { header: 'Category', key: 'category', width: 25 },
  ];

  detailSheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E4053' } };
  });

  for (const t of transactions) {
    const r = detailSheet.addRow({
      id: t.id,
      date: t.date,
      description: t.description,
      amount: t.amount,
      type: t.type === 'income' ? 'Income' : 'Expense',
      category: t.category,
    });
    r.getCell('amount').numFmt = currencyFormat;
  }

  return workbook;
}

module.exports = { generatePLExcel };
