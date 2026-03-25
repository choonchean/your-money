import { useState, useMemo } from 'react';
import { CURRENCIES } from '../data';

export default function AddCashflowModal({ creditCards, expenseCategories, businessExpenseCategories = [], incomeCategories, savedDescriptions, netWorthAccounts = [], onAdd, onClose, prefill }) {
  const [type, setType] = useState('expense');
  const [name, setName] = useState(prefill?.name || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [amount, setAmount] = useState(prefill?.amount || '');
  const [currency, setCurrency] = useState('MYR');
  const [exchangeRate, setExchangeRate] = useState('');
  const [date, setDate] = useState(prefill?.date || new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [creditCardId, setCreditCardId] = useState(creditCards[0]?.id || '');
  const [expenseType, setExpenseType] = useState('Personal');
  const [category, setCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [linkedAccountId, setLinkedAccountId] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [subscriptionDate, setSubscriptionDate] = useState('');

  const isSubscriptionCategory = (cat) => {
    const lower = (cat || '').toLowerCase();
    return lower.includes('subscription');
  };

  const selectedCard = useMemo(() => creditCards.find(cc => cc.id === creditCardId), [creditCards, creditCardId]);

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory('');
    setShowNewCategory(false);
    setNewCategory('');
    setLinkedAccountId('');
    if (newType === 'creditcard' && selectedCard?.currency) {
      setCurrency(selectedCard.currency);
    } else if (newType !== 'creditcard') {
      setCurrency('MYR');
      setExchangeRate('');
    }
  };

  const handleCardChange = (id) => {
    setCreditCardId(id);
    const card = creditCards.find(cc => cc.id === id);
    if (card?.currency) {
      setCurrency(card.currency);
      if (card.currency === 'MYR') setExchangeRate('');
    }
  };

  const isForeign = currency !== 'MYR';
  const myrAmount = useMemo(() => {
    if (!amount) return 0;
    if (!isForeign) return parseFloat(amount);
    if (!exchangeRate) return 0;
    return parseFloat(amount) * parseFloat(exchangeRate);
  }, [amount, exchangeRate, isForeign]);

  const currencySymbol = CURRENCIES.find(c => c.code === currency)?.symbol || currency;

  const filteredSuggestions = useMemo(() => {
    if (!name || name.length < 1) return [];
    return savedDescriptions.filter(d => d.toLowerCase().includes(name.toLowerCase())).slice(0, 5);
  }, [name, savedDescriptions]);

  const currentCategories = type === 'income'
    ? (incomeCategories || [])
    : expenseType === 'Business'
      ? (businessExpenseCategories || [])
      : (expenseCategories || []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !amount) return;
    if (isForeign && !exchangeRate) return;

    const finalCategory = showNewCategory ? newCategory : category;

    const entry = {
      type,
      name,
      amount: myrAmount,
      originalAmount: parseFloat(amount),
      originalCurrency: currency,
      exchangeRate: isForeign ? parseFloat(exchangeRate) : 1,
      date,
      note,
      category: finalCategory || undefined,
      expenseType: (type === 'expense' || type === 'creditcard') ? expenseType : undefined,
      linkedAccountId: linkedAccountId || undefined,
      isRecurring,
      subscriptionDate: isSubscriptionCategory(finalCategory) && subscriptionDate ? subscriptionDate : undefined,
    };

    if (type === 'creditcard') {
      entry.creditCardId = creditCardId;
    }

    onAdd(entry);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" style={{ maxHeight: '85vh', overflowY: 'auto' }}>
        <div className="modal-header">
          <span className="modal-title">Add Transaction</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type Toggle */}
          <div className="type-toggle">
            <button type="button" className={type === 'income' ? 'active' : ''} onClick={() => handleTypeChange('income')}>Income</button>
            <button type="button" className={type === 'expense' ? 'active' : ''} onClick={() => handleTypeChange('expense')}>Expense</button>
            <button type="button" className={type === 'creditcard' ? 'active' : ''} onClick={() => handleTypeChange('creditcard')}>Credit Card</button>
          </div>

          {type === 'creditcard' && (
            <div className="form-group">
              <label className="form-label">Card</label>
              {creditCards.length === 0 ? (
                <div className="no-cards-hint">No cards added yet. Add a card first from the Cashflow page.</div>
              ) : (
                <select className="form-select" value={creditCardId} onChange={(e) => handleCardChange(e.target.value)}>
                  {creditCards.map(cc => (
                    <option key={cc.id} value={cc.id}>{cc.name} ({cc.currency || 'MYR'})</option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Personal / Business toggle (expenses & credit card only) */}
          {(type === 'expense' || type === 'creditcard') && (
            <div className="form-group">
              <label className="form-label">Type</label>
              <div className="expense-type-toggle">
                <button type="button" className={expenseType === 'Personal' ? 'active' : ''} onClick={() => { setExpenseType('Personal'); setCategory(''); setShowNewCategory(false); }}>Personal</button>
                <button type="button" className={expenseType === 'Business' ? 'active' : ''} onClick={() => { setExpenseType('Business'); setCategory(''); setShowNewCategory(false); }}>Business</button>
              </div>
            </div>
          )}

          {/* Description with autocomplete */}
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Description</label>
            <input
              className="form-input"
              type="text"
              placeholder={type === 'income' ? 'e.g. Client payment' : type === 'creditcard' ? 'e.g. Online Purchase' : 'e.g. Groceries'}
              value={name}
              onChange={(e) => { setName(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            />
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="suggestions-dropdown">
                {filteredSuggestions.map((s, i) => (
                  <div key={i} className="suggestion-item" onMouseDown={() => { setName(s); setShowSuggestions(false); }}>
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category / Source */}
          <div className="form-group">
            <label className="form-label">{type === 'income' ? 'Source' : 'Category'}</label>
            {!showNewCategory ? (
              <select className="form-select" value={category} onChange={(e) => {
                if (e.target.value === '__new__') {
                  setShowNewCategory(true);
                  setCategory('');
                } else {
                  setCategory(e.target.value);
                }
              }}>
                <option value="">{type === 'income' ? 'Select source' : 'Select category'}</option>
                {currentCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="__new__">+ Add new {type === 'income' ? 'source' : 'category'}</option>
              </select>
            ) : (
              <div className="new-category-row">
                <input
                  className="form-input"
                  type="text"
                  placeholder={type === 'income' ? 'New source name' : 'New category name'}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  autoFocus
                />
                <button type="button" className="cancel-new-cat" onClick={() => { setShowNewCategory(false); setNewCategory(''); }}>
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Subscription Date */}
          {isSubscriptionCategory(showNewCategory ? newCategory : category) && (
            <div className="form-group">
              <label className="form-label">Subscription Date <span className="form-label-hint">(renewal/start date)</span></label>
              <input className="form-input" type="date" value={subscriptionDate} onChange={(e) => setSubscriptionDate(e.target.value)} />
            </div>
          )}

          {/* Currency + Amount */}
          <div className="form-row">
            <div className="form-group" style={{ flex: '0 0 110px' }}>
              <label className="form-label">Currency</label>
              <select className="form-select" value={currency} onChange={(e) => { setCurrency(e.target.value); if (e.target.value === 'MYR') setExchangeRate(''); }}>
                {CURRENCIES.map(c => (<option key={c.code} value={c.code}>{c.code}</option>))}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Amount ({currency})</label>
              <input className="form-input" type="number" placeholder="0.00" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>

          {isForeign && (
            <div className="form-group">
              <label className="form-label">Exchange Rate (1 {currency} = ? MYR)</label>
              <input className="form-input" type="number" placeholder="e.g. 4.47" step="0.0001" value={exchangeRate} onChange={(e) => setExchangeRate(e.target.value)} />
              {amount && exchangeRate && (
                <div className="conversion-preview">
                  {currencySymbol} {parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  {' → '}
                  <strong>RM {myrAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Note</label>
            <input className="form-input" type="text" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {/* Link to Net Worth account */}
          {netWorthAccounts.length > 0 && (
            <div className="form-group">
              <label className="form-label">
                {type === 'income' ? 'Receive to' : 'Pay from'}
                <span className="form-label-hint"> (auto-updates balance)</span>
              </label>
              <select className="form-select" value={linkedAccountId} onChange={(e) => setLinkedAccountId(e.target.value)}>
                <option value="">None (manual)</option>
                {netWorthAccounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.categoryName})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Recurring toggle */}
          <div className="form-group recurring-toggle-row">
            <label className="form-label">Monthly Recurring</label>
            <label className="toggle-switch small">
              <input type="checkbox" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>
          {isRecurring && (
            <div className="recurring-hint">This transaction will auto-repeat every month.</div>
          )}

          <button type="submit" className="form-submit">Add</button>
        </form>
      </div>
    </div>
  );
}
