import { useRef, useState } from 'react';
import { Plus, UserCheck, UserX, Trash2, Users, SearchX } from 'lucide-react';
import { rooms, instrumentKinds } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { SortTh } from '@/components/SortTh.jsx';
import { EmptyRow } from '@/components/EmptyState.jsx';
import { Avatar, CsvButton } from './shared.jsx';
import { downloadCSV, confirmDelete, matches, isValidPhone } from '@/utils.js';
import { toast } from '@/feedback.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { useSort } from '@/hooks/useSort.js';
import { createStudent, updateStudent, updateStudentStatus, deleteStudent, createTeacher, updateTeacher, deleteTeacher } from '@/services';

const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? '—';

const SORT = {
  name: (p) => p.name,
  instrument: (p) => p.instrument,
  room: (p) => roomName(p.roomId),
  phone: (p) => p.phone ?? '',
  active: (p) => (p.active ? 0 : 1),
};

export function People({ students, setStudents, teachers, setTeachers, peopleTab: tab, setPeopleTab: setTab }) {
  const [q, setQ] = useState('');
  const isStudents = tab === 'students';
  const people = isStudents ? students : teachers;
  const setPeople = isStudents ? setStudents : setTeachers;

  const empty = { name: '', instrument: instrumentKinds[0], roomId: rooms[0].id, phone: '' };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const formRef = useRef(null);
  const who = isStudents ? 'Öğrenci' : 'Öğretmen';

  const filtered = people.filter((p) => matches(q, p.name, p.instrument, roomName(p.roomId), p.phone));
  const { sorted: list, sort, toggle, sortKey } = useSort(filtered, SORT, { key: 'name', dir: 'asc' });
  const { items, pager } = usePagination(list, { resetKey: `${tab}|${q}|${sortKey}` });
  const th = (label, k) => <SortTh label={label} k={k} sort={sort} toggle={toggle} />;

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (!isValidPhone(form.phone)) {
      toast('Telefon numarası yalnızca rakam ve boşluk içerebilir.', 'error');
      return;
    }
    const { ok, data: created } = await runAction(() => (isStudents ? createStudent(form) : createTeacher(form)), `${who} eklendi: ${form.name.trim()}`);
    if (!ok) return;
    setPeople((list) => [...list, created]);
    setForm(empty);
  };
  const update = async (p, patch) => {
    const next = { ...p, ...patch };
    const { ok } = await runAction(() => {
      if ('active' in patch) return updateStudentStatus(p.id, patch.active);
      return isStudents ? updateStudent(p.id, next) : updateTeacher(p.id, next);
    }, 'active' in patch ? `${p.name} ${patch.active ? 'aktif' : 'pasif'} yapıldı` : `${p.name} → ${roomName(next.roomId)}`);
    if (ok) setPeople((list) => list.map((x) => (x.id === p.id ? next : x)));
  };
  const remove = async (p) => {
    if (!(await confirmDelete(p.name))) return;
    const { ok } = await runAction(() => (isStudents ? deleteStudent(p.id) : deleteTeacher(p.id)), `${p.name} silindi`);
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

      <form className="panel form" onSubmit={add} ref={formRef}>
        <input placeholder={isStudents ? 'Öğrenci adı soyadı' : 'Öğretmen adı soyadı'} value={form.name} onChange={set('name')} required className="grow-input" />
        <select value={form.instrument} onChange={set('instrument')} aria-label="Enstrüman">
          {instrumentKinds.concat(['Grup', 'Ses Mühendisi']).map((k) => <option key={k}>{k}</option>)}
        </select>
        <select value={form.roomId} onChange={set('roomId')} aria-label="Salon">{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <input placeholder="Telefon" value={form.phone} onChange={set('phone')} inputMode="tel" />
        <button className="primary"><Plus size={16} /> Ekle</button>
      </form>

      <section className="panel table-wrap">
        <table className="responsive">
          <thead><tr>{th('Ad Soyad', 'name')}{th('Enstrüman', 'instrument')}{th('Salon', 'room')}{th('Telefon', 'phone')}{isStudents && th('Durum', 'active')}<th><span className="sr-only">İşlemler</span></th></tr></thead>
          <tbody>
            {people.length === 0 && <EmptyRow colSpan={6} icon={Users} title={`Henüz ${who.toLocaleLowerCase('tr')} yok`} text="Yukarıdaki formdan ilk kaydı ekleyebilirsin." action={{ label: `${who} ekle`, onClick: () => formRef.current?.querySelector('input')?.focus() }} />}
            {people.length > 0 && list.length === 0 && <EmptyRow colSpan={6} icon={SearchX} title="Sonuç bulunamadı" text={`“${q.trim()}” ile eşleşen kayıt yok.`} action={{ label: 'Aramayı temizle', onClick: () => setQ('') }} />}
            {items.map((p) => (
              <tr key={p.id} className={isStudents && !p.active ? 'dim' : ''}>
                <td data-label="Ad Soyad"><span className="name-cell"><Avatar name={p.name} /><strong>{p.name}</strong></span></td>
                <td data-label="Enstrüman">{p.instrument}</td>
                <td data-label="Salon">
                  <select className="inline-select" value={p.roomId} onChange={(e) => update(p, { roomId: e.target.value })} aria-label={`${p.name} salonunu değiştir`}>
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </td>
                <td className="mono" data-label="Telefon">{p.phone || '—'}</td>
                {isStudents && (
                  <td data-label="Durum">
                    <button className={`status ${p.active ? 'ok' : 'wait'}`} onClick={() => update(p, { active: !p.active })}>
                      {p.active ? <UserCheck size={14} /> : <UserX size={14} />}{p.active ? 'Aktif' : 'Pasif'}
                    </button>
                  </td>
                )}
                <td className="actions-cell"><button className="icon-btn" aria-label={`${p.name} sil`} onClick={() => remove(p)}><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination {...pager} />
      </section>
    </>
  );
}
