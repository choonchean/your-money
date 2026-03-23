import { useState } from 'react';

export default function ExportModal({ onExport, onClose }) {
  const [sheets, setSheets] = useState({
    netWorth: true,
    income: true,
    expenses: true,
    creditCard: true,
  });

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const today = now.toISOString().split('T')[0];

  const [dateFrom, setDateFrom] = useState(firstOfMonth);
  const [dateTo, setDateTo] = useState(today);

  const toggleSheet = (key) => setSheets(prev => ({ ...prev, [key]: !prev[key] }));

  const handleExport = () => {
    onExport({ sheets, dateFrom, dateTo });
    onClose();
  };

  const anySelected = Object.values(sheets).some(v => v);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <span className="modal-title">Export to Excel</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <div className="form-group">
          <label className="form-label">Include</label>
          <div className="export-checkboxes">
            {[
              { key: 'netWorth', label: 'Net Worth' },
              { key: 'income', label: 'Income' },
              { key: 'expenses', label: 'Expenses' },
              { key: 'creditCard', label: 'Credit Card' },
            ].map(item => (
              <label key={item.key} className="export-checkbox-row">
                <input type="checkbox" checked={sheets[item.key]} onChange={() => toggleSheet(item.key)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Date Range (for transactions)</label>
          <div className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" style={{ fontSize: 11 }}>From</label>
              <input className="form-input" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" style={{ fontSize: 11 }}>To</label>
              <input className="form-input" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>
        </div>

        <button className="form-submit" onClick={handleExport} disabled={!anySelected}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16, display: 'inline', verticalAlign: 'middle', marginRight: 6 }}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download
        </button>
      </div>
    </div>
  );
}
