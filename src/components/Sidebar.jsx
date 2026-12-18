import { AudioLines, LogOut, RotateCcw, Moon, Sun } from 'lucide-react';
import { studio } from '@/data/studioData.js';
import { Avatar } from '@/pages/shared.jsx';

export default function Sidebar({ nav, page, onSelect, session, onReset, onLogout, theme, onToggleTheme }) {
  const themeLabel = theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç';
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo"><AudioLines size={18} /></span>
        <div><strong>{studio.name}</strong><small>{studio.tagline}</small></div>
      </div>
      <nav>
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => onSelect(id)} title={label} aria-label={label} aria-current={page === id ? 'page' : undefined}>
            <Icon size={18} /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="admin">
        <Avatar name={session.name} />
        <div className="grow"><strong>{session.name}</strong><small>@{session.user}</small></div>
        <button className="icon-btn" onClick={onToggleTheme} title={themeLabel} aria-label={themeLabel}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        <button className="icon-btn" onClick={onReset} title="Verileri yenile" aria-label="Verileri yenile"><RotateCcw size={16} /></button>
        <button className="icon-btn" onClick={onLogout} title="Çıkış yap" aria-label="Çıkış yap"><LogOut size={16} /></button>
      </div>
    </aside>
  );
}
