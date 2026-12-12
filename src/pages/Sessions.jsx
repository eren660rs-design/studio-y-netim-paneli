import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { rooms, serviceTypes } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { Badge, CsvButton } from './shared.jsx';
import { tl, today, downloadCSV, confirmDelete, matches } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { createSession, deleteSession, createPayment } from '@/services';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

export function Sessions({ sessions, setSessions, students, teachers, setPayments }) {
  const empty = { time: '', student: students[0]?.name ?? '', roomId: rooms[0].id, type: serviceTypes[0], hours: 1, teacher: teachers[0]?.name ?? '—' };
  const [form, setForm] = useState(empty);
  const [q, setQ] = useState('');
  const [bill, setBill] = useState(true);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const price = rooms.find((r) => r.id === form.roomId).price * Number(form.hours || 0);

  const list = sessions.filter((s) => matches(q, s.time, s.student, roomName(s.roomId), s.type, s.teacher));
  const { items, pager } = usePagination(list, { resetKey: q });

  const add = async (e) => {
    e.preventDefault();
    if (!form.time || !form.student) return;
    const { ok, data: created } = await runAction(() => createSession({ ...form, date: today(), price }));
    if (!ok) return;
    setSessions((list) => [...list, created].sort((a, b) => a.time.localeCompare(b.time)));
    if (bill) {
      // Fatura numarası (no) sunucuda verilir.
      const res = await runAction(() => createPayment({ client: form.student, service: form.type, amount: price, date: today() }));
      if (res.ok) setPayments((list) => [...list, res.data]);
    }
    setForm(empty);
  };
  const remove = async (s) => {
    if (!confirmDelete(`${s.time} ${s.student} seansı`)) return;
    const { ok } = await runAction(() => deleteSession(s.id));
    if (ok) setSessions((list) => list.filter((x) => x.id !== s.id));
  };

  const exportCsv = () => downloadCSV('seanslar', list, [
    { label: 'Saat', key: 'time' }, { label: 'Öğrenci / Müşteri', key: 'student' },
    { label: 'Salon', get: (s) => roomName(s.roomId) }, { label: 'Tür', key: 'type' },
    { label: 'Süre (saat)', key: 'hours' }, { label: 'Öğretmen', key: 'teacher' },
    { label: 'Ücret (TL)', get: (s) => Number(s.price).toLocaleString('tr-TR') },
  ]);

  return (
    <>
      <form className="panel form" onSubmit={add}>
        <input type="time" value={form.time} onChange={set('time')} required aria-label="Saat" />
        <select value={form.student} onChange={set('student')} aria-label="Öğrenci">{students.map((s) => <option key={s.id}>{s.name}</option>)}</select>
        <select value={form.roomId} onChange={set('roomId')} aria-label="Salon">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <select value={form.type} onChange={set('type')} aria-label="Tür">{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select>
        <select value={form.teacher} onChange={set('teacher')} aria-label="Öğretmen">
          <option>—</option>{teachers.map((t) => <option key={t.id}>{t.name}</option>)}
        </select>
        <label className="field-num"><input type="number" min="1" max="12" value={form.hours} onChange={set('hours')} /> saat</label>
        <label className="check">
          <input type="checkbox" checked={bill} onChange={(e) => setBill(e.target.checked)} /><span className="box" />
          Ödeme kaydı aç ({tl(price)})
        </label>
        <button className="primary"><Plus size={16} /> Seans ekle</button>
      </form>

      <section className="panel table-wrap">
        <div className="panel-head">
          <h2>Bugünün seansları <small>{sessions.length}</small></h2>
          <div className="panel-tools">
            <SearchInput value={q} onChange={setQ} placeholder="Seans ara" />
            <CsvButton onClick={exportCsv} />
          </div>
        </div>
        <table>
          <thead><tr><th>Saat</th><th>Öğrenci / Müşteri</th><th>Salon</th><th>Tür</th><th>Süre</th><th>Öğretmen</th><th>Ücret</th><th /></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={8}><small>{q.trim() ? 'Kayıt bulunamadı.' : 'Bugün için seans yok.'}</small></td></tr>}
            {items.map((s) => (
              <tr key={s.id}>
                <td className="mono">{s.time}</td>
                <td><strong>{s.student}</strong></td>
                <td>{roomName(s.roomId)}</td>
                <td><Badge type={s.type} /></td>
                <td>{s.hours} sa</td>
                <td>{s.teacher}</td>
                <td>{tl(s.price)}</td>
                <td><button className="icon-btn" aria-label="Sil" onClick={() => remove(s)}><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination {...pager} />
      </section>
    </>
  );
}
