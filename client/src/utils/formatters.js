export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatPercent(value) {
  return `${(value || 0).toFixed(1)}%`;
}

export const CATEGORY_LABELS = {
  revenue: 'Revenue / Sales',
  cogs: 'Cost of Goods Sold',
  payroll: 'Payroll & Benefits',
  rent: 'Rent & Facilities',
  utilities: 'Utilities',
  marketing: 'Marketing & Advertising',
  insurance: 'Insurance',
  supplies: 'Office Supplies & Equipment',
  professional_services: 'Professional Services',
  travel: 'Travel & Meals',
  software: 'Software & Subscriptions',
  other: 'Other Operating Expenses',
};
