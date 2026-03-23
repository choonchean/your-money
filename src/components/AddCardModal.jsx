import { useState } from 'react';
import { CURRENCIES } from '../data';

export default function AddCardModal({ onAdd, onClose }) {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('MYR');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;
    onAdd({ name, currency });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <span className="modal-title">Add Credit Card</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Card Name</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Visa Gold"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Default Currency</label>
            <select className="form-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="form-submit">Add Card</button>
        </form>
      </div>
    </div>
  );
}
