import { Inbox } from 'lucide-react';

// Liste boşken gösterilir. action: { label, onClick } verilirse altına bir buton eklenir.
export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon size={22} /></span>
      <strong>{title}</strong>
      {text && <small>{text}</small>}
      {action && <button type="button" className="ghost sm" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}

// Tablo içinde tüm satırı kaplayan boş durum.
export function EmptyRow({ colSpan, ...props }) {
  return <tr className="empty-row"><td colSpan={colSpan}><EmptyState {...props} /></td></tr>;
}
