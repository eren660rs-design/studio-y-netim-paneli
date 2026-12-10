import { useEffect } from 'react';
import { X, Download, Guitar, Piano, Drum, Mic, KeyboardMusic, Speaker, Music } from 'lucide-react';

export const CsvButton = ({ onClick }) => (
  <button type="button" className="ghost" onClick={onClick}><Download size={15} /> CSV indir</button>
);

export const Badge = ({ type }) => <span className={`badge t-${type.toLowerCase()}`}>{type}</span>;

export function Progress({ value, max }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return <div className="progress" title={`%${pct}`}><span style={{ width: `${pct}%` }} /></div>;
}

export const Avatar = ({ name, lg }) => (
  <span className={`avatar ${lg ? 'lg' : ''}`}>{name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
);

const ICONS = { Gitar: Guitar, 'Bas Gitar': Guitar, Piyano: Piano, Klavye: KeyboardMusic, Davul: Drum, Mikrofon: Mic, Amfi: Speaker };
export const InstrumentIcon = ({ kind, size = 18 }) => {
  const Icon = ICONS[kind] ?? Music;
  return <Icon size={size} />;
};

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Kapat"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

