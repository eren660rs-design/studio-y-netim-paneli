import { ChevronLeft, ChevronRight } from 'lucide-react';

// Gösterilecek sayfa numaraları: ilk, son, seçili sayfa ve iki komşusu; aradaki boşluklar '…' olur.
// Örn. 20 sayfada 9. sayfa: 1 … 8 9 10 … 20
function pageList(page, count) {
  const wanted = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...wanted].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
}

// usePagination'ın döndürdüğü pager ile kullanılır: <Pagination {...pager} />
// Tek sayfalık listelerde görünmez.
export function Pagination({ page, pageCount, start, size, total, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <nav className="pagination" aria-label="Sayfalar">
      <small>{start + 1}–{Math.min(start + size, total)} / {total} kayıt</small>
      <div className="pagination-nav">
        <button type="button" className="ghost sm" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Önceki sayfa"><ChevronLeft size={15} /></button>
        {pageList(page, pageCount).map((p, i) => (p === '…'
          ? <span key={`gap-${i}`} className="page-gap" aria-hidden>…</span>
          : (
            <button
              key={p} type="button" className={`page-btn ${p === page ? 'active' : ''}`}
              aria-current={p === page ? 'page' : undefined} aria-label={`${p}. sayfa`} onClick={() => onChange(p)}
            >{p}</button>
          )))}
        <button type="button" className="ghost sm" disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label="Sonraki sayfa"><ChevronRight size={15} /></button>
      </div>
    </nav>
  );
}
