import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, CalendarX2, SearchX } from 'lucide-react';
import { rooms, serviceTypes } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { SortTh } from '@/components/SortTh.jsx';
import { EmptyRow } from '@/components/EmptyState.jsx';
import { SkeletonBlock } from '@/components/Skeleton.jsx';
import { Badge, CsvButton } from './shared.jsx';
import { tl, trDate, today, downloadCSV, confirmDelete, matches } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { useSort } from '@/hooks/useSort.js';
import { createSession, deleteSession, createPayment, getSessions } from '@/services';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

const SORT = {
  time: (s) => s.time,
  student: (s) => s.student,
  room: (s) => roomName(s.roomId),
  type: (s) => s.type,
  hours: (s) => Number(s.hours),
  teacher: (s) => s.teacher,
  price: (s) => Number(s.price),
};

// Bugün dışındaki bir günün seanslarını sunucudan çeker.
// Bugünün seansları zaten App'te yüklü olduğu için onlar için istek atılmaz.
function useDaySessions(date, isToday) {
  const [state, setState] = useState({ date: null, list: [], error: null });
  useEffect(() => {
    if (isToday) return undefined;
    const ctrl = new AbortController();
    getSessions({ date }, { signal: ctrl.signal })
      .then((list) => setState({ date, list, error: null }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ date, list: [], error: e }); });
    return () => ctrl.abort();
  }, [date, isToday]);
  const setList = (fn) => setState((s) => ({ ...s, list: fn(s.list) }));
  return { ...state, loading: !isToday && state.date !== date, setList };
}

export function Sessions({ sessions, setSessions, students, teachers, setPayments }) {
  const [date, setDate] = useState(today);
  const isToday = date === today();
  const day = useDaySessions(date, isToday);
  const rows = isToday ? sessions : day.list;
  const setRows = isToday ? setSessions : day.setList;

  const empty = { date, time: '', student: students[0]?.name ?? '', roomId: rooms[0].id, type: serviceTypes[0], hours: 1, teacher: teachers[0]?.name ?? '—' };
  const [form, setForm] = useState(empty);
  const [q, setQ] = useState('');
  const [bill, setBill] = useState(true);
  const formRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const price = rooms.find((r) => r.id === form.roomId).price * Number(form.hours || 0);

  const filtered = rows.filter((s) => matches(q, s.time, s.student, roomName(s.roomId), s.type, s.teacher));
  const { sorted: list, sort, toggle, sortKey } = useSort(filtered, SORT, { key: 'time', dir: 'asc' });
  const { items, pager } = usePagination(list, { resetKey: `${date}|${q}|${sortKey}` });
  const th = (label, k) => <SortTh label={label} k={k} sort={sort} toggle={toggle} />;

  const add = async (e) => {
    e.preventDefault();
    if (!form.time || !form.student) return;
    const { ok, data: created } = await runAction(() => createSession({ ...form, price }), `${form.time} seansı eklendi`);
    if (!ok) return;
    const append = (list) => [...list, created].sort((a, b) => a.time.localeCompare(b.time));
    if (form.date === today()) setSessions(append);
    if (!isToday && form.date === date) day.setList(append);
    if (bill) {
      // Fatura numarası (no) sunucuda verilir.
      const res = await runAction(() => createPayment({ client: form.student, service: form.type, amount: price, date: form.date }), 'Ödeme kaydı açıldı');
      if (res.ok) setPayments((list) => [...list, res.data]);
    }
    setForm({ ...empty, date: form.date });
  };
  const remove = async (s) => {
    if (!(await confirmDelete(`${s.time} ${s.student} seansı`))) return;
    const { ok } = await runAction(() => deleteSession(s.id), 'Seans silindi');
    if (ok) setRows((list) => list.filter((x) => x.id !== s.id));
  };

  const exportCsv = () => downloadCSV(`seanslar-${date}`, list, [
    { label: 'Saat', key: 'time' }, { label: 'Öğrenci / Müşteri', key: 'student' },
    { label: 'Salon', get: (s) => roomName(s.roomId) }, { label: 'Tür', key: 'type' },
    { label: 'Süre (saat)', key: 'hours' }, { label: 'Öğretmen', key: 'teacher' },
    { label: 'Ücret (TL)', get: (s) => Number(s.price).toLocaleString('tr-TR') },
  ]);

  const focusForm = () => formRef.current?.querySelector('input')?.focus();
  let emptyRow = null;
  if (day.error && !isToday) {
    emptyRow = <EmptyRow colSpan={8} icon={CalendarX2} title="Seanslar alınamadı" text={day.error.message} />;
  } else if (rows.length === 0) {
    emptyRow = <EmptyRow colSpan={8} icon={CalendarX2} title={isToday ? 'Bugün için seans yok' : `${trDate(date)} için seans yok`} text="Yukarıdaki formdan yeni bir seans ekleyebilirsin." action={{ label: 'Seans ekle', onClick: focusForm }} />;
  } else if (list.length === 0) {
    emptyRow = <EmptyRow colSpan={8} icon={SearchX} title="Sonuç bulunamadı" text={`“${q.trim()}” ile eşleşen seans yok.`} action={{ label: 'Aramayı temizle', onClick: () => setQ('') }} />;
  }

  return (
    <>
      <form className="panel form" onSubmit={add} ref={formRef}>
        <input type="time" value={form.time} onChange={set('time')} required aria-label="Saat" />
        <input type="date" value={form.date} onChange={set('date')} required aria-label="Seans tarihi" />
        <select value={form.student} onChange={set('student')} aria-label="Öğrenci">{students.map((s) => <option key={s.id}>{s.name}</option>)}</select>
        <select value={form.roomId} onChange={set('roomId')} aria-label="Salon">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <select value={form.type} onChange={set('type')} aria-label="Tür">{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select>
        <select value={form.teacher} onChange={set('teacher')} aria-label="Öğretmen">
          <option>—</option>{teachers.map((t) => <option key={t.id}>{t.name}</option>)}
        </select>
        <label className="field-num"><input type="number" min="1" max="12" value={form.hours} onChange={set('hours')} aria-label="Süre (saat)" /> saat</label>
        <label className="check">
          <input type="checkbox" checked={bill} onChange={(e) => setBill(e.target.checked)} /><span className="box" />
          Ödeme kaydı aç ({tl(price)})
        </label>
        <button className="primary"><Plus size={16} /> Seans ekle</button>
      </form>

      <section className="panel table-wrap">
        <div className="panel-head">
          <h2>{isToday ? 'Bugünün seansları' : `${trDate(date)} seansları`} <small>{rows.length}</small></h2>
          <div className="panel-tools">
            <div className="date-filter">
              <input type="date" className="filter-input" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Gün seç" />
              {!isToday && <button type="button" className="ghost sm" onClick={() => setDate(today())}>Bugün</button>}
            </div>
            <SearchInput value={q} onChange={setQ} placeholder="Seans ara" />
            <CsvButton onClick={exportCsv} />
          </div>
        </div>
        <table className="responsive">
          <thead><tr>{th('Saat', 'time')}{th('Öğrenci / Müşteri', 'student')}{th('Salon', 'room')}{th('Tür', 'type')}{th('Süre', 'hours')}{th('Öğretmen', 'teacher')}{th('Ücret', 'price')}<th><span className="sr-only">İşlemler</span></th></tr></thead>
          <tbody>
            {day.loading
              ? [0, 1, 2].map((i) => <tr key={i}><td colSpan={8}><SkeletonBlock h={22} /></td></tr>)
              : emptyRow}
            {!day.loading && items.map((s) => (
              <tr key={s.id}>
                <td className="mono" data-label="Saat">{s.time}</td>
                <td data-label="Öğrenci"><strong>{s.student}</strong></td>
                <td data-label="Salon">{roomName(s.roomId)}</td>
                <td data-label="Tür"><Badge type={s.type} /></td>
                <td data-label="Süre">{s.hours} sa</td>
                <td data-label="Öğretmen">{s.teacher}</td>
                <td data-label="Ücret">{tl(s.price)}</td>
                <td className="actions-cell"><button className="icon-btn" aria-label={`${s.time} ${s.student} seansını sil`} onClick={() => remove(s)}><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!day.loading && <Pagination {...pager} />}
      </section>
    </>
  );
}
