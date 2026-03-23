import { useState, useMemo } from 'react';

function formatNumber(num) {
  return num.toLocaleString('en-US');
}

function formatDecimal(num) {
  const whole = Math.floor(num);
  const decimal = (num % 1).toFixed(2).slice(1);
  return { whole: formatNumber(whole), decimal: decimal === '.00' ? '.00' : decimal };
}

const CATEGORY_EMOJI = {
  liquidFunds: '💰',
  investments: '📈',
  fixedAssets: '🏠',
  receivables: '📋',
  liabilities: '📉',
};

export default function CategoryList({ categories, hideAmount, totals }) {
  const [expandedCategories, setExpandedCategories] = useState(
    Object.fromEntries(categories.map(c => [c.id, true]))
  );

  const toggleCategory = (id) => {
    setExpandedCategories(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const grandTotal = useMemo(() => {
    return categories
      .filter(c => !c.isLiability)
      .reduce((sum, c) => sum + c.items.reduce((s, i) => s + i.amount, 0), 0);
  }, [categories]);

  return (
    <div className="category-list">
      {categories.map(category => {
        const catTotal = category.items.reduce((s, i) => s + i.amount, 0);
        const isExpanded = expandedCategories[category.id];
        const isLiability = category.isLiability;
        const itemCount = category.items.length;
        const allocationPct = grandTotal > 0 && !isLiability ? Math.round((catTotal / grandTotal) * 100) : 0;

        return (
          <div key={category.id} className="category-card">
            <div className="category-header" onClick={() => toggleCategory(category.id)}>
              <div className="category-header-left">
                <div className="category-icon-circle" style={{ backgroundColor: category.color + '18', color: category.color }}>
                  {CATEGORY_EMOJI[category.id] || '📁'}
                </div>
                <div>
                  <span className="category-name">{category.name}</span>
                  <div className="category-meta">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    {!isLiability && grandTotal > 0 && catTotal > 0 && (
                      <span className="category-alloc"> · {allocationPct}%</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="category-header-right">
                <div className={`category-total ${isLiability ? 'liability-amount' : ''}`}>
                  {hideAmount ? '••••' : (isLiability && catTotal > 0 ? '-' : '') + formatNumber(catTotal)}
                </div>
                <svg className={`chevron ${isExpanded ? 'open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </div>
            </div>

            {/* Allocation bar */}
            {!isLiability && catTotal > 0 && !hideAmount && (
              <div className="category-alloc-bar">
                <div className="category-alloc-fill" style={{ width: `${allocationPct}%`, backgroundColor: category.color }} />
              </div>
            )}

            {isExpanded && itemCount > 0 && (
              <div className="category-items category-items-enter">
                {category.items.map(item => {
                  const percent = catTotal > 0 ? Math.round((item.amount / catTotal) * 100) : 0;
                  const { whole, decimal } = formatDecimal(item.amount);

                  return (
                    <div key={item.id} className="category-item">
                      <div className="item-left">
                        <span className="item-percent" style={{ backgroundColor: category.color }}>
                          {percent}%
                        </span>
                        <div>
                          <div className="item-name">{item.name}</div>
                          {item.note && <div className="item-note">{item.note}</div>}
                          {item.updatedAt && (
                            <div className="item-updated-label">Updated {item.updatedAt}</div>
                          )}
                        </div>
                      </div>
                      <div className="item-right">
                        <div className={`item-amount ${isLiability ? 'liability-amount' : ''}`}>
                          {hideAmount ? '••••' : (
                            <>{isLiability && '-'}{whole}<sup>{decimal}</sup></>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {isExpanded && itemCount === 0 && (
              <div className="category-items">
                <div className="category-empty">
                  <span className="category-empty-icon">+</span>
                  <span>Add your first {category.name.toLowerCase()} item</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
