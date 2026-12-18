import { useRef, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Wrench, Guitar, SearchX } from 'lucide-react';
import { rooms, instrumentKinds } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { EmptyState } from '@/components/EmptyState.jsx';
import { InstrumentIcon, CsvButton } from './shared.jsx';
import { downloadCSV, confirmDelete, matches } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { createInstrument, updateInstrumentStatus, deleteInstrument } from '@/services';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

export function Instruments({ instruments, setInstruments }) {
  const [filter, setFilter] = useState('Tümü');
  const [q, setQ] = useState('');
  const empty = { name: '', kind: instrumentKinds[0], roomId: rooms[0].id, count: 1 };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const formRef = useRef(null);

  const kinds = ['Tümü', ...instrumentKinds.filter((k) => instruments.some((i) => i.kind === k))];
  const list = instruments.filter((i) => (filter === 'Tümü' || i.kind === filter)
    && matches(q, i.name, i.kind, roomName(i.roomId), i.ok ? 'Hazır' : 'Bakımda'));
  const { items, pager } = usePagination(list, { size: 12, resetKey: `${filter}|${q}` });
  const total = instruments.reduce((s, i) => s + Number(i.count), 0);
  const broken = instruments.filter((i) => !i.ok).length;

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const { ok, data: created } = await runAction(() => createInstrument(form), `Enstrüman eklendi: ${form.name.trim()}`);
    if (!ok) return;
    setInstruments((list) => [...list, created]);
    setForm(empty);
  };
  const toggle = async (i) => {
    const { ok } = await runAction(() => updateInstrumentStatus(i.id, !i.ok), `${i.name} ${i.ok ? 'bakıma alındı' : 'hazır'}`);
    if (ok) setInstruments((list) => list.map((x) => (x.id === i.id ? { ...x, ok: !i.ok } : x)));
  };
  const remove = async (i) => {
    if (!(await confirmDelete(i.name))) return;
    const { ok } = await runAction(() => deleteInstrument(i.id), `${i.name} silindi`);
    if (ok) setInstruments((list) => list.filter((x) => x.id !== i.id));
  };

  const exportCsv = () => downloadCSV('enstrumanlar', list, [
    { label: 'Enstrüman', key: 'name' }, { label: 'Tür', key: 'kind' },
    { label: 'Salon', get: (i) => roomName(i.roomId) }, { label: 'Adet', key: 'count' },
    { label: 'Durum', get: (i) => (i.ok ? 'Hazır' : 'Bakımda') },
  ]);

  return (
    <>
      <form className="panel form" onSubmit={add} ref={formRef}>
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
        <SearchInput value={q} onChange={setQ} placeholder="Enstrüman ara" />
        <span className="muted">{total} adet · {broken} bakımda</span>
        <CsvButton onClick={exportCsv} />
      </div>

      <section className="inst-grid">
        {instruments.length === 0 && <EmptyState icon={Guitar} title="Henüz enstrüman yok" text="Yukarıdaki formdan ilk enstrümanı ekleyebilirsin." action={{ label: 'Enstrüman ekle', onClick: () => formRef.current?.querySelector('input')?.focus() }} />}
        {instruments.length > 0 && list.length === 0 && <EmptyState icon={SearchX} title="Sonuç bulunamadı" text="Tür filtresini ya da aramayı değiştirmeyi dene." action={{ label: 'Filtreleri temizle', onClick: () => { setQ(''); setFilter('Tümü'); } }} />}
        {items.map((i) => (
          <article key={i.id} className={`inst-card ${i.ok ? '' : 'dim'}`}>
            <span className="inst-icon"><InstrumentIcon kind={i.kind} size={30} /></span>
            <strong>{i.name}</strong>
            <small>{i.kind} · {roomName(i.roomId)}</small>
            <div className="inst-foot">
              <span className="count">×{i.count}</span>
              <button className={`status ${i.ok ? 'ok' : 'wait'}`} onClick={() => toggle(i)}>
                {i.ok ? <CheckCircle2 size={14} /> : <Wrench size={14} />}{i.ok ? 'Hazır' : 'Bakımda'}
              </button>
              <button className="icon-btn" aria-label={`${i.name} sil`} onClick={() => remove(i)}><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </section>
      <Pagination {...pager} />
    </>
  );
}
