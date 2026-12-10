import { AudioLines, LogOut, RotateCcw } from 'lucide-react';
import { studio } from '../data/stuidoData.js';

export default function Sidebar({ nav, page, onSelect, session, onReset, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo"><AudioLines size={18} /></span>
        <div><strong>{studio.name}</strong><small>{studio.tagline}</small></div>
      </div>
      <nav>
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => onSelect(id)} title={label} aria-label={label}>
            <Icon size={18} /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="admin">
        <span className="avatar">YÖ</span>
        <div className="grow"><strong>{session.name}</strong><small>@{session.user}</small></div>
        <button className="icon-btn" onClick={onReset} title="Örnek verilere dön" aria-label="Örnek verilere dön"><RotateCcw size={16} /></button>
        <button className="icon-btn" onClick={onLogout} title="Çıkış yap" aria-label="Çıkış yap"><LogOut size={16} /></button>
      </div>
    </aside>
  );
}
