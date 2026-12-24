import { useEffect, useState } from 'react';
import { askConfirm } from './feedback.js';

export const tl = (n) => `₺${Number(n).toLocaleString('tr-TR')}`;

export const trDate = (iso) => new Date(iso).toLocaleDateString('tr-TR');

export const today = () => new Date().toISOString().slice(0, 10);

export const byName = (a, b) => a.name.localeCompare(b.name, 'tr');

// Arama kutusu: metin, verilen alanlardan herhangi birinde geçiyor mu?
export const matches = (q, ...fields) =>
  fields.join(' ').toLocaleLowerCase('tr').includes(q.trim().toLocaleLowerCase('tr'));

// Boş bırakılabilir; doluysa yalnızca rakam ve boşluk kabul edilir.
export const isValidPhone = (v) => !v.trim() || /^[\d\s]+$/.test(v.trim());

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* yok say */ }
  }, [key, value]);
  return [value, setValue];
}

// Excel'de Türkçe karakterler bozulmasın diye BOM + noktalı virgül kullanılır.
export function downloadCSV(filename, rows, columns) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [columns.map((c) => esc(c.label)).join(';')]
    .concat(rows.map((r) => columns.map((c) => esc(c.get ? c.get(r) : r[c.key])).join(';')));
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${filename}-${today()}.csv` });
  a.click();
  URL.revokeObjectURL(a.href);
}

// Onay penceresi açar; kullanıcı "Sil" derse true döner. Kullanım: if (!(await confirmDelete('Ali'))) return;
export const confirmDelete = (what) => askConfirm({ title: 'Silinsin mi?', message: `${what} kalıcı olarak silinecek. Bu işlem geri alınamaz.` });

export const invoiceNo = (p) => `RS-${new Date(p.date).getFullYear()}-${String(p.no).padStart(4, '0')}`;
