const CATEGORIES = {
  REVENUE: {
    id: 'revenue',
    label: 'Revenue / Sales',
    section: 'income',
    keywords: [
      'payment received', 'deposit', 'sales', 'income', 'revenue',
      'invoice paid', 'client payment', 'customer payment', 'transfer in',
      'direct deposit', 'ach credit', 'wire transfer in', 'refund received',
      'service fee earned', 'commission', 'royalty', 'dividend',
    ],
  },
  COGS: {
    id: 'cogs',
    label: 'Cost of Goods Sold',
    section: 'cogs',
    keywords: [
      'cost of goods', 'materials', 'inventory', 'wholesale',
      'raw materials', 'manufacturing', 'production cost', 'freight',
      'shipping cost', 'supplier', 'vendor payment', 'purchase order',
    ],
  },
  PAYROLL: {
    id: 'payroll',
    label: 'Payroll & Benefits',
    section: 'opex',
    keywords: [
      'salary', 'wages', 'payroll', 'employee', 'compensation',
      'benefits', 'health insurance', 'retirement', '401k', 'bonus',
      'contractor', 'freelancer', 'staffing', 'paycheck',
      'workers comp', 'unemployment tax',
    ],
  },
  RENT: {
    id: 'rent',
    label: 'Rent & Facilities',
    section: 'opex',
    keywords: [
      'rent', 'lease', 'office space', 'building', 'property',
      'maintenance', 'cleaning service', 'janitorial', 'security',
      'parking', 'storage', 'warehouse',
    ],
  },
  UTILITIES: {
    id: 'utilities',
    label: 'Utilities',
    section: 'opex',
    keywords: [
      'electric', 'water', 'gas', 'internet', 'phone', 'utility',
      'power', 'energy', 'telecom', 'cable', 'broadband', 'wifi',
      'sewage', 'trash', 'waste management',
    ],
  },
  MARKETING: {
    id: 'marketing',
    label: 'Marketing & Advertising',
    section: 'opex',
    keywords: [
      'advertising', 'marketing', 'ads', 'promotion', 'social media',
      'google ads', 'facebook ads', 'seo', 'content marketing',
      'branding', 'print ad', 'billboard', 'sponsorship', 'campaign',
      'mailchimp', 'hubspot', 'meta ads',
    ],
  },
  INSURANCE: {
    id: 'insurance',
    label: 'Insurance',
    section: 'opex',
    keywords: [
      'insurance', 'premium', 'coverage', 'liability', 'policy',
      'business insurance', 'general liability', 'professional liability',
      'property insurance', 'cyber insurance',
    ],
  },
  SUPPLIES: {
    id: 'supplies',
    label: 'Office Supplies & Equipment',
    section: 'opex',
    keywords: [
      'supplies', 'office supplies', 'equipment', 'furniture',
      'computer', 'printer', 'toner', 'paper', 'staples',
      'amazon', 'office depot',
    ],
  },
  PROFESSIONAL_SERVICES: {
    id: 'professional_services',
    label: 'Professional Services',
    section: 'opex',
    keywords: [
      'legal', 'attorney', 'lawyer', 'accounting', 'accountant',
      'consulting', 'advisory', 'audit', 'tax preparation', 'cpa',
      'bookkeeping', 'notary',
    ],
  },
  TRAVEL: {
    id: 'travel',
    label: 'Travel & Meals',
    section: 'opex',
    keywords: [
      'travel', 'flight', 'airfare', 'hotel', 'lodging', 'uber',
      'lyft', 'taxi', 'rental car', 'meal', 'restaurant', 'dining',
      'conference', 'mileage', 'parking fee',
    ],
  },
  SOFTWARE: {
    id: 'software',
    label: 'Software & Subscriptions',
    section: 'opex',
    keywords: [
      'software', 'subscription', 'saas', 'license', 'cloud',
      'aws', 'azure', 'google cloud', 'microsoft 365', 'adobe',
      'slack', 'zoom', 'dropbox', 'quickbooks', 'stripe fee',
      'github', 'jira', 'notion', 'figma',
    ],
  },
  OTHER: {
    id: 'other',
    label: 'Other Operating Expenses',
    section: 'opex',
    keywords: [],
  },
};

const CATEGORY_LIST = Object.values(CATEGORIES);
const CATEGORY_IDS = CATEGORY_LIST.map((c) => c.id);

module.exports = { CATEGORIES, CATEGORY_LIST, CATEGORY_IDS };
