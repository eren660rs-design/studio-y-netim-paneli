import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

// Tıklanınca o kolona göre sıralayan tablo başlığı. useSort'un sort ve toggle değerleriyle kullanılır.
export function SortTh({ label, k, sort, toggle }) {
  const active = sort.key === k;
  const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className={`sort-btn ${active ? 'active' : ''}`} onClick={() => toggle(k)}>
        {label} <Icon size={13} aria-hidden />
      </button>
    </th>
  );
}
