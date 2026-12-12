import { useState } from 'react';
import { Plus, UserCheck, UserX, Trash2 } from 'lucide-react';
import { rooms, instrumentKinds } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { Avatar, CsvButton } from './shared.jsx';
import { downloadCSV, confirmDelete, byName, matches } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { createStudent, updateStudent, updateStudentStatus, deleteStudent, createTeacher, updateTeacher, deleteTeacher } from '@/services';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

export function People({ students, setStudents, teachers, setTeachers, peopleTab: tab, setPeopleTab: setTab }) {
  const [q, setQ] = useState('');
  const isStudents = tab === 'students';
  const people = isStudents ? students : teachers;
  const setPeople = isStudents ? setStudents : setTeachers;

  const empty = { name: '', instrument: instrumentKinds[0], roomId: rooms[0].id, phone: '' };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const list = people
    .filter((p) => matches(q, p.name, p.instrument, roomName(p.roomId), p.phone))
    .sort(byName);
  const { items, pager } = usePagination(list, { resetKey: `${tab}|${q}` });

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const { ok, data: created } = await runAction(() => (isStudents ? createStudent(form) : createTeacher(form)));
    if (!ok) return;
    setPeople((list) => [...list, created]);
    setForm(empty);
  };
  const update = async (p, patch) => {
    const next = { ...p, ...patch };
    const { ok } = await runAction(() => {
      if ('active' in patch) return updateStudentStatus(p.id, patch.active);
      return isStudents ? updateStudent(p.id, next) : updateTeacher(p.id, next);
    });
    if (ok) setPeople((list) => list.map((x) => (x.id === p.id ? next : x)));
  };
  const remove = async (p) => {
    if (!confirmDelete(p.name)) return;
    const { ok } = await runAction(() => (isStudents ? deleteStudent(p.id) : deleteTeacher(p.id)));
    if (ok) setPeople((list) => list.filter((x) => x.id !== p.id));
  };

  const exportCsv = () => downloadCSV(isStudents ? 'ogrenciler' : 'ogretmenler', list, [
    { label: 'Ad Soyad', key: 'name' }, { label: 'Enstrüman', key: 'instrument' },
    { label: 'Salon', get: (p) => roomName(p.roomId) }, { label: 'Telefon', key: 'phone' },
    ...(isStudents ? [{ label: 'Durum', get: (p) => (p.active ? 'Aktif' : 'Pasif') }] : []),
  ]);

  return (
    <>
      <div className="toolbar">
        <div className="tabs">
          <button className={isStudents ? 'active' : ''} onClick={() => setTab('students')}>Öğrenciler ({students.length})</button>
          <button className={!isStudents ? 'active' : ''} onClick={() => setTab('teachers')}>Öğretmenler ({teachers.length})</button>
        </div>
        <SearchInput value={q} onChange={setQ} placeholder="Ad, enstrüman, salon veya telefon ara" />
        <CsvButton onClick={exportCsv} />
      </div>

      <form className="panel form" onSubmit={add}>
        <input placeholder={isStudents ? 'Öğrenci adı soyadı' : 'Öğretmen adı soyadı'} value={form.name} onChange={set('name')} required className="grow-input" />
        <select value={form.instrument} onChange={set('instrument')} aria-label="Enstrüman">
          {instrumentKinds.concat(['Grup', 'Ses Mühendisi']).map((k) => <option key={k}>{k}</option>)}
        </select>
        <select value={form.roomId} onChange={set('roomId')} aria-label="Salon">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <input placeholder="Telefon" value={form.phone} onChange={set('phone')} inputMode="tel" />
        <button className="primary"><Plus size={16} /> Ekle</button>
      </form>

      <section className="panel table-wrap">
        <table>
          <thead><tr><th>Ad Soyad</th><th>Enstrüman</th><th>Salon</th><th>Telefon</th>{isStudents && <th>Durum</th>}<th /></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={6}><small>Kayıt bulunamadı.</small></td></tr>}
            {items.map((p) => (
              <tr key={p.id} className={isStudents && !p.active ? 'dim' : ''}>
                <td><span className="name-cell"><Avatar name={p.name} /><strong>{p.name}</strong></span></td>
                <td>{p.instrument}</td>
                <td>
                  <select className="inline-select" value={p.roomId} onChange={(e) => update(p, { roomId: e.target.value })} aria-label="Salon değiştir">
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </td>
                <td className="mono">{p.phone || '—'}</td>
                {isStudents && (
                  <td>
                    <button className={`status ${p.active ? 'ok' : 'wait'}`} onClick={() => update(p, { active: !p.active })}>
                      {p.active ? <UserCheck size={14} /> : <UserX size={14} />}{p.active ? 'Aktif' : 'Pasif'}
                    </button>
                  </td>
                )}
                <td><button className="icon-btn" aria-label={`${p.name} sil`} onClick={() => remove(p)}><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination {...pager} />
      </section>
    </>
  );
}
