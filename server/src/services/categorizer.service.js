const { CATEGORY_LIST } = require('../config/categories');

function categorizeTransaction(transaction) {
  const desc = transaction.description.toLowerCase();

  for (const category of CATEGORY_LIST) {
    if (category.id === 'other') continue;

    for (const keyword of category.keywords) {
      if (desc.includes(keyword.toLowerCase())) {
        return {
          ...transaction,
          category: category.id,
          originalCategory: category.id,
        };
      }
    }
  }

  if (transaction.type === 'income') {
    return {
      ...transaction,
      category: 'revenue',
      originalCategory: 'revenue',
    };
  }

  return {
    ...transaction,
    category: 'other',
    originalCategory: 'other',
  };
}

function categorizeTransactions(transactions) {
  return transactions.map(categorizeTransaction);
}

module.exports = { categorizeTransactions, categorizeTransaction };
