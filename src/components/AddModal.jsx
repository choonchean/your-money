import { useState } from 'react';

export default function AddModal({ categories, onAdd, onClose }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !amount) return;

    const now = new Date();
    const updatedAt = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    onAdd({ categoryId, name, amount: parseFloat(amount), note, updatedAt });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <span className="modal-title">Add Item</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" type="text" placeholder="e.g. Savings Account" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Amount (MYR)</label>
            <input className="form-input" type="number" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Note</label>
            <input className="form-input" type="text" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <button type="submit" className="form-submit">Add</button>
        </form>
      </div>
    </div>
  );
}
