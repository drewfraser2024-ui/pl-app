const Papa = require('papaparse');
const XLSX = require('xlsx');
const fs = require('fs');
const { extractTransactions } = require('../utils/transaction-extractor');

async function parseFile(filePath, mimeType) {
  let rawRows;
  const isCsv =
    mimeType === 'text/csv' ||
    mimeType === 'text/plain' ||
    mimeType === 'application/csv';

  if (isCsv) {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const result = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });
    rawRows = result.data;
  } else {
    const workbook = XLSX.readFile(filePath);
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    rawRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  }

  if (!rawRows || rawRows.length === 0) {
    throw new Error('The uploaded file contains no data. Please check the file and try again.');
  }

  return extractTransactions(rawRows);
}

module.exports = { parseFile };
