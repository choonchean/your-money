import { useState, useMemo, useCallback, useEffect } from 'react';
import { initialData, initialCashflowData, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES, BUSINESS_EXPENSE_CATEGORIES, defaultSettings, defaultProfile } from './data';
import Treemap from './components/Treemap';
import CategoryList from './components/CategoryList';
import CashflowTab from './components/CashflowTab';
import AddModal from './components/AddModal';
import AddCashflowModal from './components/AddCashflowModal';
import AddCardModal from './components/AddCardModal';
import SettingsPage from './components/SettingsPage';
import ProfilePage from './components/ProfilePage';
import BottomNav from './components/BottomNav';
import ExportModal from './components/ExportModal';
import ReceiptScanner from './components/ReceiptScanner';
import { exportToExcel } from './utils/excel';
import './App.css';

function App() {
  const [data, setData] = useState(initialData);
  const [cashflowData, setCashflowData] = useState(initialCashflowData);
  const [activeTab, setActiveTab] = useState('networth');
  const [subView, setSubView] = useState('treemap');
  const [showModal, setShowModal] = useState(false);
  const [showCashflowModal, setShowCashflowModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [hideAmount, setHideAmount] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);
  const [profile, setProfile] = useState(defaultProfile);
  const [expenseCategories, setExpenseCategories] = useState(DEFAULT_EXPENSE_CATEGORIES);
  const [businessExpenseCategories, setBusinessExpenseCategories] = useState(BUSINESS_EXPENSE_CATEGORIES);
  const [incomeCategories, setIncomeCategories] = useState(DEFAULT_INCOME_CATEGORIES);
  const [savedDescriptions, setSavedDescriptions] = useState([]);
  const [recurringItems, setRecurringItems] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showReceiptScanner, setShowReceiptScanner] = useState(false);
  const [receiptPrefill, setReceiptPrefill] = useState(null);

  // Get all net worth accounts for "Pay from / Receive to"
  const netWorthAccounts = useMemo(() => {
    const accounts = [];
    data.categories.forEach(cat => {
      cat.items.forEach(item => {
        accounts.push({
          id: item.id,
          name: item.name,
          categoryId: cat.id,
          categoryName: cat.name,
          isLiability: cat.isLiability || false,
        });
      });
    });
    return accounts;
  }, [data]);

  // Auto-apply recurring items on month change
  useEffect(() => {
    if (recurringItems.length === 0) return;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    recurringItems.forEach(ri => {
      if (ri.lastApplied === currentMonth) return;

      const entry = {
        ...ri,
        date: now.toISOString().split('T')[0],
        id: `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      };

      // Apply the recurring transaction
      setCashflowData(prev => {
        if (entry.type === 'income') {
          return { ...prev, income: [...prev.income, entry] };
        } else if (entry.type === 'expense') {
          return { ...prev, expenses: [...prev.expenses, entry] };
        } else {
          return {
            ...prev,
            creditCards: prev.creditCards.map(cc =>
              cc.id === entry.creditCardId
                ? { ...cc, items: [...cc.items, entry] }
                : cc
            ),
          };
        }
      });

      // Reconcile if linked account
      if (entry.linkedAccountId) {
        reconcileAccount(entry);
      }

      // Mark as applied this month
      setRecurringItems(prev =>
        prev.map(r => r.recurringId === ri.recurringId ? { ...r, lastApplied: currentMonth } : r)
      );
    });
  }, [recurringItems]);

  const totals = useMemo(() => {
    const assets = data.categories
      .filter(c => !c.isLiability)
      .reduce((sum, c) => sum + c.items.reduce((s, i) => s + i.amount, 0), 0);
    const liabilities = data.categories
      .filter(c => c.isLiability)
      .reduce((sum, c) => sum + c.items.reduce((s, i) => s + i.amount, 0), 0);
    return { assets, liabilities, net: assets - liabilities };
  }, [data]);

  const reconcileAccount = (entry) => {
    if (!entry.linkedAccountId) return;

    setData(prev => ({
      ...prev,
      categories: prev.categories.map(cat => ({
        ...cat,
        items: cat.items.map(item => {
          if (item.id !== entry.linkedAccountId) return item;

          // Income adds to account, expense/cc deducts
          const adjustment = entry.type === 'income' ? entry.amount : -entry.amount;
          return { ...item, amount: item.amount + adjustment, updatedAt: new Date().toISOString().split('T')[0] };
        }),
      })),
    }));
  };

  const handleAddItem = (newItem) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(cat =>
        cat.id === newItem.categoryId
          ? { ...cat, items: [...cat.items, { ...newItem, id: `item_${Date.now()}` }] }
          : cat
      ),
    }));
    setShowModal(false);
  };

  const handleRenameCategory = (oldName, newName, type) => {
    if (type === 'expense') {
      setExpenseCategories(prev => prev.map(c => c === oldName ? newName : c));
      setCashflowData(prev => ({
        ...prev,
        expenses: prev.expenses.map(e => e.category === oldName ? { ...e, category: newName } : e),
        creditCards: prev.creditCards.map(cc => ({
          ...cc,
          items: cc.items.map(e => e.category === oldName ? { ...e, category: newName } : e),
        })),
      }));
    } else if (type === 'business') {
      setBusinessExpenseCategories(prev => prev.map(c => c === oldName ? newName : c));
      setCashflowData(prev => ({
        ...prev,
        expenses: prev.expenses.map(e => e.category === oldName ? { ...e, category: newName } : e),
        creditCards: prev.creditCards.map(cc => ({
          ...cc,
          items: cc.items.map(e => e.category === oldName ? { ...e, category: newName } : e),
        })),
      }));
    } else if (type === 'income') {
      setIncomeCategories(prev => prev.map(c => c === oldName ? newName : c));
      setCashflowData(prev => ({
        ...prev,
        income: prev.income.map(e => e.category === oldName ? { ...e, category: newName } : e),
      }));
    }
  };

  const handleDeleteCategory = (name, type) => {
    if (type === 'expense') {
      setExpenseCategories(prev => prev.filter(c => c !== name));
    } else if (type === 'business') {
      setBusinessExpenseCategories(prev => prev.filter(c => c !== name));
    } else if (type === 'income') {
      setIncomeCategories(prev => prev.filter(c => c !== name));
    }
  };

  const handleAddCashflow = (entry) => {
    // Save description for autocomplete
    if (entry.name && !savedDescriptions.includes(entry.name)) {
      setSavedDescriptions(prev => [...prev, entry.name]);
    }
    // Add new category if provided
    if (entry.type === 'income' && entry.category && !incomeCategories.includes(entry.category)) {
      setIncomeCategories(prev => [...prev, entry.category]);
    } else if (entry.category && entry.expenseType === 'Business' && !businessExpenseCategories.includes(entry.category)) {
      setBusinessExpenseCategories(prev => [...prev, entry.category]);
    } else if (entry.category && entry.expenseType !== 'Business' && !expenseCategories.includes(entry.category)) {
      setExpenseCategories(prev => [...prev, entry.category]);
    }

    // Save as recurring if flagged
    if (entry.isRecurring) {
      const recurringId = `rec_${Date.now()}`;
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      setRecurringItems(prev => [...prev, {
        ...entry,
        recurringId,
        lastApplied: currentMonth,
      }]);
    }

    const newEntry = { ...entry, id: `cf_${Date.now()}` };
    delete newEntry.isRecurring;

    setCashflowData(prev => {
      if (entry.type === 'income') {
        return { ...prev, income: [...prev.income, newEntry] };
      } else if (entry.type === 'expense') {
        return { ...prev, expenses: [...prev.expenses, newEntry] };
      } else {
        return {
          ...prev,
          creditCards: prev.creditCards.map(cc =>
            cc.id === entry.creditCardId
              ? { ...cc, items: [...cc.items, newEntry] }
              : cc
          ),
        };
      }
    });

    // Reconcile linked account
    reconcileAccount(entry);

    setShowCashflowModal(false);
  };

  const handleAddCard = (card) => {
    setCashflowData(prev => ({
      ...prev,
      creditCards: [...prev.creditCards, { ...card, id: `cc_${Date.now()}`, items: [] }],
    }));
    setShowAddCardModal(false);
  };

  const handleExport = useCallback((options = {}) => {
    exportToExcel(data, cashflowData, options);
  }, [data, cashflowData]);

  const formatNumber = (num) => num.toLocaleString('en-US');

  // Settings & Profile pages
  if (activeTab === 'settings' || activeTab === 'more') {
    return (
      <>
        <SettingsPage
          settings={settings}
          onUpdate={setSettings}
          onExport={handleExport}
          onBack={() => setActiveTab('networth')}
          expenseCategories={expenseCategories}
          businessExpenseCategories={businessExpenseCategories}
          incomeCategories={incomeCategories}
          onRenameCategory={handleRenameCategory}
          onDeleteCategory={handleDeleteCategory}
        />
        <BottomNav activeTab="more" onTabChange={setActiveTab} />
      </>
    );
  }

  if (activeTab === 'profile') {
    return (
      <>
        <ProfilePage profile={profile} onUpdate={setProfile} onBack={() => setActiveTab('networth')} />
        <BottomNav activeTab="more" onTabChange={setActiveTab} />
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="header">
        <span className="header-title">Your Money</span>
        <div className="header-actions">
          <button className="header-btn" onClick={() => setActiveTab('profile')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 22, height: 22 }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>
          <button className="header-btn" onClick={() => setActiveTab('settings')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 22, height: 22 }}>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Tab Switch */}
      <div className="main-tabs">
        <button className={activeTab === 'networth' ? 'active' : ''} onClick={() => setActiveTab('networth')}>
          Net Worth
        </button>
        <button className={activeTab === 'cashflow' ? 'active' : ''} onClick={() => setActiveTab('cashflow')}>
          Cashflow
        </button>
      </div>

      {activeTab === 'networth' ? (
        <>
          <div className="net-worth-section">
            <div className="net-worth-label">
              My Assets ({data.currency})
              <svg className="eye-icon" onClick={() => setHideAmount(!hideAmount)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {hideAmount ? (
                  <>
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </>
                ) : (
                  <>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                )}
              </svg>
            </div>
            <div className="net-worth-amount">
              <span>{hideAmount ? '••••••' : formatNumber(totals.net)}</span>
              <button className="add-button" onClick={() => setShowModal(true)}>+</button>
            </div>
          </div>

          <div className="view-toggle">
            <button className={subView === 'treemap' ? 'active' : ''} onClick={() => setSubView('treemap')}>Overview</button>
            <button className={subView === 'list' ? 'active' : ''} onClick={() => setSubView('list')}>Details</button>
          </div>

          {subView === 'treemap' && (
            <Treemap categories={data.categories} hideAmount={hideAmount} onCategoryClick={() => setSubView('list')} />
          )}
          <CategoryList categories={data.categories} hideAmount={hideAmount} totals={totals} />
        </>
      ) : (
        <CashflowTab
          cashflowData={cashflowData}
          hideAmount={hideAmount}
          currency={data.currency}
          onAdd={() => setShowCashflowModal(true)}
          onAddCard={() => setShowAddCardModal(true)}
          onExport={() => setShowExportModal(true)}
          onScan={() => setShowReceiptScanner(true)}
        />
      )}

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {showModal && (
        <AddModal categories={data.categories} onAdd={handleAddItem} onClose={() => setShowModal(false)} />
      )}
      {showCashflowModal && (
        <AddCashflowModal
          creditCards={cashflowData.creditCards}
          expenseCategories={expenseCategories}
          businessExpenseCategories={businessExpenseCategories}
          incomeCategories={incomeCategories}
          savedDescriptions={savedDescriptions}
          netWorthAccounts={netWorthAccounts}
          onAdd={handleAddCashflow}
          onClose={() => { setShowCashflowModal(false); setReceiptPrefill(null); }}
          prefill={receiptPrefill}
        />
      )}
      {showReceiptScanner && (
        <ReceiptScanner
          onResult={(data) => {
            setShowReceiptScanner(false);
            setReceiptPrefill(data);
            setShowCashflowModal(true);
          }}
          onClose={() => setShowReceiptScanner(false)}
        />
      )}
      {showAddCardModal && (
        <AddCardModal onAdd={handleAddCard} onClose={() => setShowAddCardModal(false)} />
      )}
      {showExportModal && (
        <ExportModal onExport={handleExport} onClose={() => setShowExportModal(false)} />
      )}
    </>
  );
}

export default App;
