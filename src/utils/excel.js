import * as XLSX from 'xlsx';

export function exportToExcel(netWorthData, cashflowData, options = {}) {
  const { sheets = {}, dateFrom, dateTo } = options;
  const includeAll = !sheets || Object.keys(sheets).length === 0;
  const include = {
    netWorth: includeAll || sheets.netWorth,
    income: includeAll || sheets.income,
    expenses: includeAll || sheets.expenses,
    creditCard: includeAll || sheets.creditCard,
  };

  const inRange = (dateStr) => {
    if (!dateFrom && !dateTo) return true;
    if (!dateStr) return true;
    if (dateFrom && dateStr < dateFrom) return false;
    if (dateTo && dateStr > dateTo) return false;
    return true;
  };

  const wb = XLSX.utils.book_new();

  // Sheet 1: Net Worth
  if (include.netWorth) {
    const nwRows = [];
    netWorthData.categories.forEach(cat => {
      cat.items.forEach(item => {
        nwRows.push({
          Category: cat.name,
          Name: item.name,
          Amount: item.amount,
          Note: item.note || '',
          'Last Updated': item.updatedAt || '',
          Type: cat.isLiability ? 'Liability' : 'Asset',
        });
      });
    });

    if (nwRows.length === 0) {
      nwRows.push({ Category: '', Name: 'No data', Amount: 0, Note: '', 'Last Updated': '', Type: '' });
    }

    const nwSheet = XLSX.utils.json_to_sheet(nwRows);
    XLSX.utils.book_append_sheet(wb, nwSheet, 'Net Worth');
  }

  // Sheet 2: Income
  if (include.income) {
    const incomeRows = cashflowData.income
      .filter(item => inRange(item.date))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .map(item => ({
        Date: item.date || '',
        Description: item.name,
        'Amount (MYR)': item.amount,
        'Original Currency': item.originalCurrency || 'MYR',
        'Original Amount': item.originalAmount || item.amount,
        'Exchange Rate': item.exchangeRate || 1,
        Source: item.category || '',
        Note: item.note || '',
      }));

    if (incomeRows.length === 0) {
      incomeRows.push({ Date: '', Description: 'No data', 'Amount (MYR)': 0 });
    }

    const incSheet = XLSX.utils.json_to_sheet(incomeRows);
    XLSX.utils.book_append_sheet(wb, incSheet, 'Income');
  }

  // Sheet 3: Expenses
  if (include.expenses) {
    const expenseRows = cashflowData.expenses
      .filter(item => inRange(item.date))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .map(item => ({
        Date: item.date || '',
        Description: item.name,
        'Amount (MYR)': item.amount,
        'Original Currency': item.originalCurrency || 'MYR',
        'Original Amount': item.originalAmount || item.amount,
        'Exchange Rate': item.exchangeRate || 1,
        Category: item.category || '',
        Type: item.expenseType || 'Personal',
        Note: item.note || '',
      }));

    if (expenseRows.length === 0) {
      expenseRows.push({ Date: '', Description: 'No data', 'Amount (MYR)': 0 });
    }

    const expSheet = XLSX.utils.json_to_sheet(expenseRows);
    XLSX.utils.book_append_sheet(wb, expSheet, 'Expenses');
  }

  // Sheet 4: Credit Card
  if (include.creditCard) {
    const ccRows = [];
    cashflowData.creditCards.forEach(card => {
      card.items
        .filter(item => inRange(item.date))
        .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
        .forEach(item => {
          ccRows.push({
            Card: card.name,
            Date: item.date || '',
            Description: item.name,
            'Amount (MYR)': item.amount,
            'Original Currency': item.originalCurrency || card.currency || 'MYR',
            'Original Amount': item.originalAmount || item.amount,
            'Exchange Rate': item.exchangeRate || 1,
            Category: item.category || '',
            Type: item.expenseType || 'Personal',
            Note: item.note || '',
          });
        });
    });

    if (ccRows.length === 0) {
      ccRows.push({ Card: '', Date: '', Description: 'No data', 'Amount (MYR)': 0 });
    }

    const ccSheet = XLSX.utils.json_to_sheet(ccRows);
    XLSX.utils.book_append_sheet(wb, ccSheet, 'Credit Card');
  }

  // Download
  const fromLabel = dateFrom || 'all';
  const toLabel = dateTo || 'all';
  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `YourMoney_${fromLabel}_to_${toLabel}_${date}.xlsx`);
}
