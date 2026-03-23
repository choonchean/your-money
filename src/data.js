export const CATEGORY_COLORS = {
  liquidFunds: '#7BC67E',
  investments: '#8B7EC8',
  fixedAssets: '#5B8DB8',
  receivables: '#E8A87C',
  liabilities: '#E07B7B',
  creditCard: '#D4759E',
};

export const CURRENCIES = [
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'KRW', name: 'Korean Won', symbol: '₩' },
  { code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
];

// Personal expense categories
export const DEFAULT_EXPENSE_CATEGORIES = [
  'Meals',
  'Groceries',
  'Transport',
  'Petrol',
  'Shopping',
  'Entertainment',
  'Sports',
  'Health',
  'Education',
  'Utilities',
  'Rent',
  'Insurance',
  'Subscriptions',
  'Travel',
  'TNG Top Up',
  'Car Loan Payment',
  'House Loan Payment',
  'Others',
];

// Business expense categories (replaces personal list when in business mode)
export const BUSINESS_EXPENSE_CATEGORIES = [
  'Staff Salary',
  'EPF',
  'SOCSO',
  'Office Rent',
  'Utilities',
  'Software Subscriptions',
  'Business Travel',
  'Marketing',
  'Professional Services',
  'Office Supplies',
  'Business Insurance',
  'Equipment',
  'Tax',
  'Others',
];

// Net Worth category icons (SVG path data)
export const CATEGORY_ICONS = {
  liquidFunds: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
  investments: 'M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z',
  fixedAssets: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  receivables: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  liabilities: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
};

export const DEFAULT_INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Consulting',
  'Rental Income',
  'Dividends',
  'Bonus',
  'Side Project',
  'Commission',
  'Others',
];

export const PIE_COLORS = [
  '#7BC67E', '#8B7EC8', '#5B8DB8', '#E8A87C', '#E07B7B',
  '#D4759E', '#6BB5C9', '#C4A35A', '#9B8EC2', '#78BFA0',
  '#D68F5E', '#8FAFD4', '#C97B7B', '#7EC6A5', '#B89BD4',
];

// Asset categories (Net Worth tab)
export const initialData = {
  currency: 'MYR',
  categories: [
    { id: 'liquidFunds', name: 'Liquid Funds', color: CATEGORY_COLORS.liquidFunds, items: [] },
    { id: 'investments', name: 'Investments', color: CATEGORY_COLORS.investments, items: [] },
    { id: 'fixedAssets', name: 'Fixed Assets', color: CATEGORY_COLORS.fixedAssets, items: [] },
    { id: 'receivables', name: 'Receivables', color: CATEGORY_COLORS.receivables, items: [] },
    { id: 'liabilities', name: 'Liabilities', color: CATEGORY_COLORS.liabilities, isLiability: true, items: [] },
  ],
};

// Cashflow categories (Cashflow tab)
export const initialCashflowData = {
  income: [],
  expenses: [],
  creditCards: [],
};

// App-wide settings
export const defaultSettings = {
  baseCurrency: 'MYR',
  darkMode: false,
  notifications: true,
  biometricLock: false,
  autoBackup: false,
  language: 'English',
  dateFormat: 'DD/MM/YYYY',
  startOfWeek: 'Monday',
  showCents: true,
};

export const defaultProfile = {
  name: '',
  email: '',
  avatar: null,
};
