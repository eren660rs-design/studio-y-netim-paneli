import { ChevronLeft, ChevronRight } from 'lucide-react';

// usePagination'ın döndürdüğü pager ile kullanılır: <Pagination {...pager} />
// Tek sayfalık listelerde görünmez.
export function Pagination({ page, pageCount, start, size, total, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <nav className="pagination" aria-label="Sayfalar">
      <small>{start + 1}–{Math.min(start + size, total)} / {total} kayıt</small>
      <div className="pagination-nav">
        <button type="button" className="ghost sm" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Önceki sayfa"><ChevronLeft size={15} /></button>
        <span className="mono" aria-live="polite">{page} / {pageCount}</span>
        <button type="button" className="ghost sm" disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label="Sonraki sayfa"><ChevronRight size={15} /></button>
      </div>
    </nav>
  );
}
