import { studio } from '../data/stuidoData.js';

export default function Toolbar({ title }) {
  const date = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <header className="toolbar">
      <div>
        <p className="muted">{studio.name} · Yönetim Paneli</p>
        <h1>{title}</h1>
      </div>
      <span className="date">{date}</span>
    </header>
  );
}
