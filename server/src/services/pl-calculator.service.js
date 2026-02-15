const { CATEGORY_LIST } = require('../config/categories');

function calculatePL(transactions) {
  const grouped = {};
  for (const t of transactions) {
    if (!grouped[t.category]) {
      grouped[t.category] = [];
    }
    grouped[t.category].push(t);
  }

  const revenueItems = grouped['revenue'] || [];
  const revenueTotal = sumAmounts(revenueItems);

  const cogsItems = grouped['cogs'] || [];
  const cogsTotal = sumAmounts(cogsItems);

  const grossProfit = revenueTotal - cogsTotal;
  const grossMargin = revenueTotal > 0 ? (grossProfit / revenueTotal) * 100 : 0;

  const opexCategories = CATEGORY_LIST.filter((c) => c.section === 'opex');
  const opexByCategory = {};
  let opexTotal = 0;

  for (const cat of opexCategories) {
    const items = grouped[cat.id] || [];
    const total = sumAmounts(items);
    opexByCategory[cat.id] = {
      label: cat.label,
      total,
      items,
    };
    opexTotal += total;
  }

  const totalExpenses = cogsTotal + opexTotal;
  const netIncome = revenueTotal - totalExpenses;
  const netMargin = revenueTotal > 0 ? (netIncome / revenueTotal) * 100 : 0;

  return {
    revenue: { total: round(revenueTotal), items: revenueItems },
    cogs: { total: round(cogsTotal), items: cogsItems },
    grossProfit: round(grossProfit),
    grossMargin: round(grossMargin),
    operatingExpenses: {
      total: round(opexTotal),
      byCategory: opexByCategory,
    },
    totalExpenses: round(totalExpenses),
    netIncome: round(netIncome),
    netMargin: round(netMargin),
  };
}

function sumAmounts(items) {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

function round(num) {
  return Math.round(num * 100) / 100;
}

module.exports = { calculatePL };
