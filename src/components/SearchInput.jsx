import { Search } from 'lucide-react';

export function SearchInput({ value, onChange, placeholder = 'Ara' }) {
  return (
    <label className="search">
      <Search size={16} />
      <input type="search" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
