// Listeyi sayfalara böler. resetKey (arama metni, sekme vb.) değişince ilk sayfaya dönülür.
import { useState } from 'react';

export function usePagination(list, { size = 10, resetKey = '' } = {}) {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const pageCount = Math.max(1, Math.ceil(list.length / size));
  // Son sayfadaki kayıtlar silinirse boş sayfada kalınmasın.
  const page = state.key === resetKey ? Math.min(state.page, pageCount) : 1;
  const start = (page - 1) * size;

  return {
    items: list.slice(start, start + size),
    pager: { page, pageCount, start, size, total: list.length, onChange: (next) => setState({ key: resetKey, page: next }) },
  };
}
