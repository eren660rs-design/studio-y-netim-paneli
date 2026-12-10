import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Wrench } from 'lucide-react';
import { rooms, instrumentKinds } from '../data/stuidoData.js';
import { InstrumentIcon, CsvButton } from './shared.jsx';
import { downloadCSV, confirmDelete } from '../utils.js';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

export function Instruments({ instruments, setInstruments }) {
  const [filter, setFilter] = useState('Tümü');
  const empty = { name: '', kind: instrumentKinds[0], roomId: rooms[0].id, count: 1 };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const kinds = ['Tümü', ...instrumentKinds.filter((k) => instruments.some((i) => i.kind === k))];
  const list = filter === 'Tümü' ? instruments : instruments.filter((i) => i.kind === filter);
  const total = instruments.reduce((s, i) => s + Number(i.count), 0);
  const broken = instruments.filter((i) => !i.ok).length;

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setInstruments([...instruments, { ...form, name: form.name.trim(), count: Number(form.count), id: Date.now(), ok: true }]);
    setForm(empty);
  };
  const toggle = (id) => setInstruments(instruments.map((i) => (i.id === id ? { ...i, ok: !i.ok } : i)));
  const remove = (i) => confirmDelete(i.name) && setInstruments(instruments.filter((x) => x.id !== i.id));

  const exportCsv = () => downloadCSV('enstrumanlar', instruments, [
    { label: 'Enstrüman', key: 'name' }, { label: 'Tür', key: 'kind' },
    { label: 'Salon', get: (i) => roomName(i.roomId) }, { label: 'Adet', key: 'count' },
    { label: 'Durum', get: (i) => (i.ok ? 'Hazır' : 'Bakımda') },
  ]);

  return (
    <>
      <form className="panel form" onSubmit={add}>
        <input placeholder="Enstrüman adı / model" value={form.name} onChange={set('name')} required className="grow-input" />
        <select value={form.kind} onChange={set('kind')} aria-label="Tür">{instrumentKinds.map((k) => <option key={k}>{k}</option>)}</select>
        <select value={form.roomId} onChange={set('roomId')} aria-label="Salon">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <label className="field-num"><input type="number" min="1" value={form.count} onChange={set('count')} /> adet</label>
        <button className="primary"><Plus size={16} /> Ekle</button>
      </form>

      <div className="toolbar">
        <div className="tabs">
          {kinds.map((k) => (
            <button key={k} className={filter === k ? 'active' : ''} onClick={() => setFilter(k)}>{k}</button>
          ))}
        </div>
        <span className="muted">{total} adet · {broken} bakımda</span>
        <CsvButton onClick={exportCsv} />
      </div>

      <section className="inst-grid">
        {list.map((i) => (
          <article key={i.id} className={`inst-card ${i.ok ? '' : 'dim'}`}>
            <span className="inst-icon"><InstrumentIcon kind={i.kind} size={30} /></span>
            <strong>{i.name}</strong>
            <small>{i.kind} · {roomName(i.roomId)}</small>
            <div className="inst-foot">
              <span className="count">×{i.count}</span>
              <button className={`status ${i.ok ? 'ok' : 'wait'}`} onClick={() => toggle(i.id)}>
                {i.ok ? <CheckCircle2 size={14} /> : <Wrench size={14} />}{i.ok ? 'Hazır' : 'Bakımda'}
              </button>
              <button className="icon-btn" aria-label={`${i.name} sil`} onClick={() => remove(i)}><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
