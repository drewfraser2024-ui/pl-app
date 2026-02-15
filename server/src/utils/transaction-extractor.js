const COLUMN_PATTERNS = {
  date: [/date/i, /trans.*date/i, /posted/i, /effective/i],
  description: [/desc/i, /memo/i, /narr/i, /detail/i, /payee/i, /merchant/i, /name/i],
  amount: [/^amount$/i, /\bamount\b/i, /^sum$/i, /^value$/i, /^total$/i, /\bnet\b/i],
  credit: [/credit/i, /deposit/i, /income/i, /receipts/i],
  debit: [/debit/i, /withdrawal/i, /payment/i, /expense/i, /charge/i],
};

function findColumn(headers, patterns) {
  for (const pattern of patterns) {
    const match = headers.find((h) => pattern.test(h));
    if (match) return match;
  }
  return null;
}

function parseMoney(value) {
  if (value === null || value === undefined) return null;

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

function extractTransactions(rawRows) {
  if (!rawRows || rawRows.length === 0) return [];

  const headers = Object.keys(rawRows[0]);
  const dateCol = findColumn(headers, COLUMN_PATTERNS.date);
  const descCol = findColumn(headers, COLUMN_PATTERNS.description);
  const amountCol = findColumn(headers, COLUMN_PATTERNS.amount);
  const creditCol = findColumn(headers, COLUMN_PATTERNS.credit);
  const debitCol = findColumn(headers, COLUMN_PATTERNS.debit);
  const fallbackDescCol = headers.find(
    (h) => ![dateCol, amountCol, creditCol, debitCol].includes(h)
  );

  if (!amountCol && !creditCol && !debitCol) {
    throw new Error(
      'Could not identify amount columns in your file. Please ensure your file has Amount, Credit/Debit, or similar columns.'
    );
  }

  return rawRows
    .map((row, index) => {
      let amount;
      let type;

      if (amountCol) {
        const raw = parseMoney(row[amountCol]);
        if (raw === null || raw === 0) return null;
        amount = Math.abs(raw);
        type = raw >= 0 ? 'income' : 'expense';
      } else if (creditCol || debitCol) {
        const creditRaw = creditCol ? parseMoney(row[creditCol]) : null;
        const debitRaw = debitCol ? parseMoney(row[debitCol]) : null;
        const credit = Math.abs(creditRaw || 0);
        const debit = Math.abs(debitRaw || 0);

        if (credit > 0) {
          amount = credit;
          type = 'income';
        } else if (debit > 0) {
          amount = debit;
          type = 'expense';
        } else {
          return null;
        }
      } else {
        return null;
      }

      if (Number.isNaN(amount) || amount === 0) return null;

      const descriptionValue = descCol
        ? row[descCol]
        : fallbackDescCol
          ? row[fallbackDescCol]
          : '';
      const description = String(descriptionValue || '').trim() || 'Unknown Transaction';

      return {
        id: index + 1,
        date: dateCol ? row[dateCol] || '' : '',
        description,
        amount: Math.round(amount * 100) / 100,
        type,
        category: null,
        originalCategory: null,
      };
    })
    .filter(Boolean);
}

module.exports = { extractTransactions };
