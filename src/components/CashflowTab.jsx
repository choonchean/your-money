import { useState, useMemo } from 'react';
import { CURRENCIES, PIE_COLORS } from '../data';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function formatMYR(num) {
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getSymbol(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol || code;
}

function PieChart({ data, hideAmount }) {
  if (data.length === 0) return null;
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  const size = 160;
  const cx = size / 2, cy = size / 2, r = 60;
  let cumulative = 0;

  const slices = data.map((d, i) => {
    const pct = d.value / total;
    const startAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    cumulative += pct;
    const endAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    const largeArc = pct > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);

    if (data.length === 1) {
      return <circle key={i} cx={cx} cy={cy} r={r} fill={PIE_COLORS[i % PIE_COLORS.length]} />;
    }

    return (
      <path key={i} d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={PIE_COLORS[i % PIE_COLORS.length]} />
    );
  });

  return (
    <div className="pie-chart-container">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>{slices}</svg>
      <div className="pie-legend">
        {data.map((d, i) => (
          <div key={i} className="pie-legend-item">
            <span className="pie-legend-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></span>
            <span className="pie-legend-label">{d.label}</span>
            <span className="pie-legend-value">{hideAmount ? '••••' : `RM ${formatMYR(d.value)}`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CashflowTab({ cashflowData, hideAmount, currency, onAdd, onAddCard, onExport }) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [viewMode, setViewMode] = useState('month');
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const prevMonth = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  };

  // Collect all categories for filter dropdown
  const allCategories = useMemo(() => {
    const cats = new Set();
    cashflowData.expenses.forEach(i => i.category && cats.add(i.category));
    cashflowData.income.forEach(i => i.category && cats.add(i.category));
    cashflowData.creditCards.forEach(cc => cc.items.forEach(i => i.category && cats.add(i.category)));
    return [...cats].sort();
  }, [cashflowData]);

  const filteredItems = useMemo(() => {
    const filterByMonth = (items) => items.filter(item => {
      if (!item.date) return true;
      const d = new Date(item.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });

    const filterByType = (items) => {
      if (filter === 'all') return items;
      return items.filter(i => (i.expenseType || 'Personal') === (filter === 'personal' ? 'Personal' : 'Business'));
    };

    const filterByCat = (items) => {
      if (!categoryFilter) return items;
      return items.filter(i => (i.category || '') === categoryFilter);
    };

    const income = filterByCat(filterByType(filterByMonth(cashflowData.income))).sort((a, b) => new Date(b.date) - new Date(a.date));
    const expenses = filterByCat(filterByType(filterByMonth(cashflowData.expenses))).sort((a, b) => new Date(b.date) - new Date(a.date));
    const ccItems = cashflowData.creditCards.flatMap(cc =>
      filterByCat(filterByType(filterByMonth(cc.items))).map(item => ({ ...item, cardName: cc.name, cardColor: cc.color }))
    ).sort((a, b) => new Date(b.date) - new Date(a.date));

    return { income, expenses, ccItems };
  }, [cashflowData, selectedMonth, selectedYear, filter, categoryFilter]);

  const totals = useMemo(() => {
    const totalIncome = filteredItems.income.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = filteredItems.expenses.reduce((s, i) => s + i.amount, 0);
    const totalCC = filteredItems.ccItems.reduce((s, i) => s + i.amount, 0);
    return { totalIncome, totalExpenses: totalExpenses + totalCC };
  }, [filteredItems]);

  const pieData = useMemo(() => {
    const catMap = {};
    [...filteredItems.expenses, ...filteredItems.ccItems].forEach(item => {
      const cat = item.category || 'Uncategorised';
      catMap[cat] = (catMap[cat] || 0) + item.amount;
    });
    return Object.entries(catMap).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [filteredItems]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderForeignLabel = (item) => {
    if (!item.originalCurrency || item.originalCurrency === 'MYR') return null;
    const sym = getSymbol(item.originalCurrency);
    return (
      <span className="foreign-badge">
        {sym} {item.originalAmount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </span>
    );
  };

  const renderTypeBadge = (item) => {
    if (!item.expenseType || item.expenseType === 'Personal') return null;
    return <span className="type-badge business">Biz</span>;
  };

  const allEmpty = filteredItems.income.length === 0
    && filteredItems.expenses.length === 0
    && filteredItems.ccItems.length === 0;

  return (
    <div className="cashflow-container">
      {/* Calendar Controls */}
      <div className="calendar-controls">
        <div className="calendar-nav">
          <button onClick={prevMonth}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span className="calendar-month">{MONTHS[selectedMonth]} {selectedYear}</span>
          <button onClick={nextMonth}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
        <div className="calendar-view-toggle">
          {['day', 'week', 'month'].map(mode => (
            <button key={mode} className={viewMode === mode ? 'active' : ''} onClick={() => setViewMode(mode)}>
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        {['all', 'personal', 'business'].map(f => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <button
          className={`filter-icon-btn ${showFilterPanel || categoryFilter ? 'active' : ''}`}
          onClick={() => setShowFilterPanel(!showFilterPanel)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
        </button>
      </div>

      {/* Expanded Filter Panel */}
      {showFilterPanel && (
        <div className="filter-panel">
          <div className="filter-panel-row">
            <label className="form-label" style={{ marginBottom: 0 }}>Category</label>
            <select className="settings-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="">All Categories</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          {categoryFilter && (
            <button className="filter-clear-btn" onClick={() => { setCategoryFilter(''); setShowFilterPanel(false); }}>
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Summary Cards */}
      <div className="cashflow-summary">
        <div className="cashflow-summary-card">
          <div className="cashflow-summary-label">Income</div>
          <div className="cashflow-summary-amount income">
            {hideAmount ? '••••' : `+${formatMYR(totals.totalIncome)}`}
          </div>
        </div>
        <div className="cashflow-summary-card">
          <div className="cashflow-summary-label">Expenses</div>
          <div className="cashflow-summary-amount expense">
            {hideAmount ? '••••' : `-${formatMYR(totals.totalExpenses)}`}
          </div>
        </div>
      </div>

      {/* Pie Chart */}
      {pieData.length > 0 && <PieChart data={pieData} hideAmount={hideAmount} />}

      {/* Action Buttons */}
      <div className="cashflow-actions">
        <div className="cashflow-actions-left">
          <button className="cashflow-action-btn" onClick={onAddCard}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
              <rect x="1" y="4" width="22" height="16" rx="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
            Add Card
          </button>
          <button className="cashflow-action-btn" onClick={onExport}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export
          </button>
        </div>
        <button className="add-button" onClick={onAdd}>+</button>
      </div>

      {allEmpty ? (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <p>No transactions yet</p>
          <p className="empty-hint">Tap + to add income, expenses, or credit card charges</p>
        </div>
      ) : (
        <>
          {/* Income */}
          {filteredItems.income.length > 0 && (
            <>
              <div className="cashflow-section-title">Income</div>
              {filteredItems.income.map(item => (
                <div key={item.id} className="cashflow-item">
                  <div className="cashflow-item-left">
                    <div className="cashflow-item-icon" style={{ background: 'rgba(52,199,89,0.12)', color: '#34C759' }}>+</div>
                    <div>
                      <div className="cashflow-item-name">{item.name} {renderTypeBadge(item)}</div>
                      <div className="cashflow-item-date">
                        {formatDate(item.date)}
                        {item.category ? ` · ${item.category}` : ''}
                        {item.note ? ` · ${item.note}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="cashflow-item-right-col">
                    <div className="cashflow-item-amount income">
                      {hideAmount ? '••••' : `+RM ${formatMYR(item.amount)}`}
                    </div>
                    {!hideAmount && renderForeignLabel(item)}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Expenses */}
          {filteredItems.expenses.length > 0 && (
            <>
              <div className="cashflow-section-title">Expenses</div>
              {filteredItems.expenses.map(item => (
                <div key={item.id} className="cashflow-item">
                  <div className="cashflow-item-left">
                    <div className="cashflow-item-icon" style={{ background: 'rgba(224,123,123,0.12)', color: 'var(--red)' }}>-</div>
                    <div>
                      <div className="cashflow-item-name">{item.name} {renderTypeBadge(item)}</div>
                      <div className="cashflow-item-date">
                        {formatDate(item.date)}
                        {item.category ? ` · ${item.category}` : ''}
                        {item.note ? ` · ${item.note}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="cashflow-item-right-col">
                    <div className="cashflow-item-amount expense">
                      {hideAmount ? '••••' : `-RM ${formatMYR(item.amount)}`}
                    </div>
                    {!hideAmount && renderForeignLabel(item)}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Credit Card */}
          {filteredItems.ccItems.length > 0 && (
            <>
              <div className="cashflow-section-title">
                <div className="credit-card-header">
                  <svg className="credit-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="1" y="4" width="22" height="16" rx="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  Credit Card
                </div>
              </div>
              {filteredItems.ccItems.map(item => (
                <div key={item.id} className="cashflow-item">
                  <div className="cashflow-item-left">
                    <div className="cashflow-item-icon" style={{ background: 'rgba(212,117,158,0.12)', color: '#D4759E' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
                        <rect x="1" y="4" width="22" height="16" rx="2" />
                        <line x1="1" y1="10" x2="23" y2="10" />
                      </svg>
                    </div>
                    <div>
                      <div className="cashflow-item-name">{item.name} {renderTypeBadge(item)}</div>
                      <div className="cashflow-item-date">
                        {formatDate(item.date)}
                        {item.cardName ? ` · ${item.cardName}` : ''}
                        {item.category ? ` · ${item.category}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="cashflow-item-right-col">
                    <div className="cashflow-item-amount expense">
                      {hideAmount ? '••••' : `-RM ${formatMYR(item.amount)}`}
                    </div>
                    {!hideAmount && renderForeignLabel(item)}
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
