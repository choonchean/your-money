import { useState } from 'react';

export default function ProfilePage({ profile, onUpdate, onBack }) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  const handleSave = () => {
    onUpdate({ ...profile, name, email });
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <button className="back-btn" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 20, height: 20 }}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="page-title">Profile</span>
      </div>

      <div className="profile-avatar-section">
        <div className="profile-avatar">
          {profile.avatar ? (
            <img src={profile.avatar} alt="Avatar" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5" style={{ width: 48, height: 48 }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          )}
        </div>
      </div>

      <div className="settings-section">
        <div className="form-group">
          <label className="form-label">Name</label>
          <input className="form-input" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="form-submit" onClick={handleSave}>Save</button>
      </div>
    </div>
  );
}
