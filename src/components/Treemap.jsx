import { useMemo } from 'react';

function formatCompact(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(num % 1000 === 0 ? 0 : 1) + 'K';
  return num.toLocaleString('en-US');
}

export default function Treemap({ categories, hideAmount, onCategoryClick }) {
  const blocks = useMemo(() => {
    const assetCategories = categories.filter(c => !c.isLiability);
    const totalAssets = assetCategories.reduce(
      (sum, c) => sum + c.items.reduce((s, i) => s + i.amount, 0),
      0
    );

    return assetCategories
      .map(cat => {
        const catTotal = cat.items.reduce((s, i) => s + i.amount, 0);
        const percent = totalAssets > 0 ? catTotal / totalAssets : 0;
        return { ...cat, total: catTotal, percent };
      })
      .filter(b => b.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [categories]);

  const layoutBlocks = useMemo(() => {
    if (blocks.length === 0) return [];

    const totalValue = blocks.reduce((s, b) => s + b.total, 0);
    const containerHeight = 220;
    const gap = 3;
    const result = [];
    const sorted = [...blocks];

    if (sorted.length === 1) {
      result.push({ ...sorted[0], style: { width: '100%', height: '100%' } });
      return result;
    }

    const firstRowPercent = sorted[0].total / totalValue;
    const firstRowHeight = Math.max(80, Math.min(containerHeight * firstRowPercent, containerHeight - 60));

    result.push({
      ...sorted[0],
      style: { width: '100%', height: `${firstRowHeight}px` },
    });

    const remainingHeight = containerHeight - firstRowHeight - gap;
    const remainingTotal = sorted.slice(1).reduce((s, b) => s + b.total, 0);

    sorted.slice(1).forEach(block => {
      const widthPercent = remainingTotal > 0 ? (block.total / remainingTotal) * 100 : 100 / (sorted.length - 1);
      result.push({
        ...block,
        style: {
          width: `calc(${widthPercent}% - ${gap}px)`,
          height: `${remainingHeight}px`,
        },
      });
    });

    return result;
  }, [blocks]);

  if (blocks.length === 0) {
    return (
      <div className="treemap-container">
        <div className="treemap-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          <span>Add assets to see your overview</span>
        </div>
      </div>
    );
  }

  return (
    <div className="treemap-container">
      <div className="treemap">
        {layoutBlocks.map(block => (
          <div
            key={block.id}
            className="treemap-block"
            style={{ ...block.style, backgroundColor: block.color }}
            onClick={onCategoryClick}
          >
            <span className="block-name">{block.name}</span>
            {!hideAmount && (
              <span className="block-amount">{formatCompact(block.total)}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
