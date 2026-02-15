const fs = require('fs');
const pdfParse = require('pdf-parse');

function parseMoney(value) {
  if (!value) return null;

  const raw = String(value).trim();
  if (!raw) return null;

  const upper = raw.toUpperCase();
  const isParenthesized = /^\(.*\)$/.test(raw);
  const isDebitMarked = /\bDR\b|DR$/.test(upper);
  const isCreditMarked = /\bCR\b|CR$/.test(upper);
  const hasTrailingMinus = /-$/.test(raw);
  const cleaned = raw
    .replace(/[\s,$]/g, '')
    .replace(/[()]/g, '')
    .replace(/-$/, '')
    .replace(/(?:DR|CR)$/i, '')
    .replace(/\b(?:DR|CR)\b/gi, '');

  if (!cleaned) return null;

  let numeric = parseFloat(cleaned);
  if (Number.isNaN(numeric)) return null;

  if (isParenthesized || isDebitMarked || hasTrailingMinus) {
    numeric = -Math.abs(numeric);
  } else if (isCreditMarked) {
    numeric = Math.abs(numeric);
  }

  return numeric;
}

async function parsePdf(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const pdfData = await pdfParse(dataBuffer);
  const text = pdfData.text;

  if (!text || text.trim().length === 0) {
    throw new Error(
      'This PDF appears to be a scanned image with no extractable text. Please use a CSV or Excel export from your bank instead.'
    );
  }

  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  const transactions = [];
  let idCounter = 1;

  const datePattern = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/;
  const amountPattern = /\(?-?\$?\d[\d,]*(?:\.\d{2})\)?/g;

  for (const line of lines) {
    const dateMatch = line.match(datePattern);
    if (!dateMatch) continue;

    const amounts = line.match(amountPattern);
    if (!amounts || amounts.length === 0) continue;

    const rawAmount = amounts[amounts.length - 1];
    const numericAmount = parseMoney(rawAmount);
    if (numericAmount === null || numericAmount === 0) continue;

    const dateEnd = line.indexOf(dateMatch[0]) + dateMatch[0].length;
    const amountStart = line.lastIndexOf(rawAmount);
    let description = line.substring(dateEnd, amountStart).trim();
    if (!description) description = 'Unknown Transaction';

    transactions.push({
      id: idCounter++,
      date: dateMatch[0],
      description,
      amount: Math.abs(numericAmount),
      type: numericAmount >= 0 ? 'income' : 'expense',
      category: null,
      originalCategory: null,
    });
  }

  if (transactions.length === 0) {
    throw new Error(
      'Could not extract any transactions from this PDF. The format may not be supported. Try exporting as CSV from your bank.'
    );
  }

  return transactions;
}

module.exports = { parsePdf };
