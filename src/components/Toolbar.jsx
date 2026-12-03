import { studio } from '../data/stuidoData.js';
export default function Toolbar() {
  return (
    <header className="toolbar">
      <p>{studio.name}</p>
      <h1> Yönetim Paneli</h1>
    </header>
  );
}