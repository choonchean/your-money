import { useState } from 'react';

export default function SettingsPage({ settings, onUpdate, onExport, onBack, expenseCategories, businessExpenseCategories, incomeCategories, onRenameCategory, onDeleteCategory }) {
  const toggle = (key) => onUpdate(prev => ({ ...prev, [key]: !prev[key] }));
  const set = (key, val) => onUpdate(prev => ({ ...prev, [key]: val }));
  const [editingCat, setEditingCat] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showCategories, setShowCategories] = useState(false);

  const startEdit = (name, type) => {
    setEditingCat({ name, type });
    setEditValue(name);
  };

  const saveEdit = () => {
    if (editValue && editValue !== editingCat.name) {
      onRenameCategory(editingCat.name, editValue, editingCat.type);
    }
    setEditingCat(null);
    setEditValue('');
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <button className="back-btn" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 20, height: 20 }}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="page-title">Settings</span>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">General</div>
        <div className="settings-row">
          <span>Base Currency</span>
          <select className="settings-select" value={settings.baseCurrency} onChange={(e) => set('baseCurrency', e.target.value)}>
            <option value="MYR">MYR</option>
            <option value="USD">USD</option>
            <option value="SGD">SGD</option>
          </select>
        </div>
        <div className="settings-row">
          <span>Language</span>
          <select className="settings-select" value={settings.language} onChange={(e) => set('language', e.target.value)}>
            <option>English</option>
            <option>Bahasa Melayu</option>
            <option>中文</option>
          </select>
        </div>
        <div className="settings-row">
          <span>Date Format</span>
          <select className="settings-select" value={settings.dateFormat} onChange={(e) => set('dateFormat', e.target.value)}>
            <option>DD/MM/YYYY</option>
            <option>MM/DD/YYYY</option>
            <option>YYYY-MM-DD</option>
          </select>
        </div>
        <div className="settings-row">
          <span>Start of Week</span>
          <select className="settings-select" value={settings.startOfWeek} onChange={(e) => set('startOfWeek', e.target.value)}>
            <option>Monday</option>
            <option>Sunday</option>
          </select>
        </div>
        <div className="settings-row">
          <span>Show Cents</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={settings.showCents} onChange={() => toggle('showCents')} />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>

      {/* Category Management */}
      <div className="settings-section">
        <div className="settings-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Categories
          <button className="cat-toggle-btn" onClick={() => setShowCategories(!showCategories)}>
            {showCategories ? 'Hide' : 'Manage'}
          </button>
        </div>
        {showCategories && (
          <>
            <div className="cat-group-label">Personal Expenses</div>
            {(expenseCategories || []).map(cat => (
              <div key={cat} className="cat-edit-row">
                {editingCat?.name === cat && editingCat?.type === 'expense' ? (
                  <div className="cat-edit-inline">
                    <input
                      className="cat-edit-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      autoFocus
                    />
                    <button className="cat-save-btn" onClick={saveEdit}>Save</button>
                    <button className="cat-cancel-btn" onClick={() => setEditingCat(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="cat-name">{cat}</span>
                    <div className="cat-actions">
                      <button className="cat-action" onClick={() => startEdit(cat, 'expense')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="cat-action delete" onClick={() => onDeleteCategory(cat, 'expense')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            <div className="cat-group-label" style={{ marginTop: 16 }}>Business Expenses</div>
            {(businessExpenseCategories || []).map(cat => (
              <div key={cat} className="cat-edit-row">
                {editingCat?.name === cat && editingCat?.type === 'business' ? (
                  <div className="cat-edit-inline">
                    <input
                      className="cat-edit-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      autoFocus
                    />
                    <button className="cat-save-btn" onClick={saveEdit}>Save</button>
                    <button className="cat-cancel-btn" onClick={() => setEditingCat(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="cat-name">{cat}</span>
                    <div className="cat-actions">
                      <button className="cat-action" onClick={() => startEdit(cat, 'business')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="cat-action delete" onClick={() => onDeleteCategory(cat, 'business')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            <div className="cat-group-label" style={{ marginTop: 16 }}>Income Sources</div>
            {(incomeCategories || []).map(cat => (
              <div key={cat} className="cat-edit-row">
                {editingCat?.name === cat && editingCat?.type === 'income' ? (
                  <div className="cat-edit-inline">
                    <input
                      className="cat-edit-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      autoFocus
                    />
                    <button className="cat-save-btn" onClick={saveEdit}>Save</button>
                    <button className="cat-cancel-btn" onClick={() => setEditingCat(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="cat-name">{cat}</span>
                    <div className="cat-actions">
                      <button className="cat-action" onClick={() => startEdit(cat, 'income')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="cat-action delete" onClick={() => onDeleteCategory(cat, 'income')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Appearance</div>
        <div className="settings-row">
          <span>Dark Mode</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={settings.darkMode} onChange={() => toggle('darkMode')} />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Security</div>
        <div className="settings-row">
          <span>Biometric Lock</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={settings.biometricLock} onChange={() => toggle('biometricLock')} />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Notifications</div>
        <div className="settings-row">
          <span>Push Notifications</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={settings.notifications} onChange={() => toggle('notifications')} />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Data</div>
        <div className="settings-row">
          <span>Auto Backup</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={settings.autoBackup} onChange={() => toggle('autoBackup')} />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <button className="settings-action-btn" onClick={onExport}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download Excel
        </button>
      </div>
    </div>
  );
}
