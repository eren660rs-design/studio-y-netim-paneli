// Tablo sıralaması. getters: { kolonAdı: (satır) => değer } — modül seviyesinde tanımlanmalı.
// Aynı kolona tekrar tıklanınca yön değişir.
import { useState } from 'react';

export function useSort(list, getters, initial) {
  const [sort, setSort] = useState(initial);
  const get = getters[sort.key];
  const sorted = [...list].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    const r = typeof x === 'number' && typeof y === 'number'
      ? x - y
      : String(x ?? '').localeCompare(String(y ?? ''), 'tr', { numeric: true });
    return sort.dir === 'asc' ? r : -r;
  });
  const toggle = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  return { sorted, sort, toggle, sortKey: `${sort.key}-${sort.dir}` };
}
