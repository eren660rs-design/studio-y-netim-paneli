import { useState } from 'react';
import { DoorOpen, GraduationCap, Users, Plus, Trash2, ChevronRight, Music } from 'lucide-react';
import { rooms, OPEN_HOURS, instrumentKinds } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { Progress, Avatar, InstrumentIcon, Modal } from './shared.jsx';
import { tl, confirmDelete, byName } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { createStudent, deleteStudent, createTeacher, deleteTeacher } from '@/services';

export function Rooms({ sessions, teachers, students, instruments, openRoom, setOpenRoom, ...rest }) {
  return (
    <>
      <p className="hint">Bir salona tıklayarak öğretmenlerini, öğrencilerini ve enstrümanlarını görebilir, yeni kişi ekleyebilirsin.</p>
      <section className="room-grid">
        {rooms.map((r) => {
          const hours = sessions.filter((s) => s.roomId === r.id).reduce((sum, s) => sum + Number(s.hours), 0);
          const t = teachers.filter((x) => x.roomId === r.id);
          const st = students.filter((x) => x.roomId === r.id);
          const inst = instruments.filter((x) => x.roomId === r.id);
          return (
            <button key={r.id} className="a-card room-card" onClick={() => setOpenRoom(r.id)}>
              <div className="a-card-top">
                <p>{r.type} · {tl(r.price)}/saat</p>
                <span className="a-card-icon"><DoorOpen size={18} /></span>
              </div>
              <strong>{r.name}</strong>
              <div className="room-meta">
                <span><GraduationCap size={14} /> {t.length ? t.map((x) => x.name).join(', ') : 'Öğretmen yok'}</span>
                <span><Users size={14} /> {st.length} öğrenci</span>
                <span><Music size={14} /> {inst.reduce((s, i) => s + i.count, 0)} enstrüman</span>
              </div>
              <div className="room-usage">
                <small>Bugün {hours} / {OPEN_HOURS} saat dolu</small>
                <Progress value={hours} max={OPEN_HOURS} />
              </div>
              <span className="room-open">Detay <ChevronRight size={14} /></span>
              <span className="a-card-line" />
            </button>
          );
        })}
      </section>

      {openRoom && (
        <RoomDetail room={rooms.find((r) => r.id === openRoom)} onClose={() => setOpenRoom(null)}
          teachers={teachers} students={students} instruments={instruments} {...rest} />
      )}
    </>
  );
}

function AddPerson({ label, onAdd }) {
  const [name, setName] = useState('');
  const [instrument, setInstrument] = useState(instrumentKinds[0]);
  const [phone, setPhone] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    // Kayıt başarısız olursa yazılanlar silinmesin.
    if (await onAdd({ name: name.trim(), instrument, phone: phone.trim() })) { setName(''); setPhone(''); }
  };
  return (
    <form className="form compact" onSubmit={submit}>
      <input placeholder={`${label} adı soyadı`} value={name} onChange={(e) => setName(e.target.value)} required />
      <select value={instrument} onChange={(e) => setInstrument(e.target.value)} aria-label="Enstrüman">
        {instrumentKinds.concat(['Grup', 'Ses Mühendisi']).map((k) => <option key={k}>{k}</option>)}
      </select>
      <input placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
      <button className="primary"><Plus size={15} /> Ekle</button>
    </form>
  );
}

function RoomDetail({ room, onClose, teachers, setTeachers, students, setStudents, instruments }) {
  const t = teachers.filter((x) => x.roomId === room.id).sort(byName);
  const st = students.filter((x) => x.roomId === room.id).sort(byName);
  const inst = instruments.filter((x) => x.roomId === room.id);

  const teacherPages = usePagination(t);
  const studentPages = usePagination(st);

  const addTeacher = async (p) => {
    const { ok, data } = await runAction(() => createTeacher({ ...p, roomId: room.id }));
    if (ok) setTeachers((list) => [...list, data]);
    return ok;
  };
  const addStudent = async (p) => {
    const { ok, data } = await runAction(() => createStudent({ ...p, roomId: room.id }));
    if (ok) setStudents((list) => [...list, data]);
    return ok;
  };
  const removeTeacher = async (p) => {
    if (!confirmDelete(p.name)) return;
    const { ok } = await runAction(() => deleteTeacher(p.id));
    if (ok) setTeachers((list) => list.filter((x) => x.id !== p.id));
  };
  const removeStudent = async (p) => {
    if (!confirmDelete(p.name)) return;
    const { ok } = await runAction(() => deleteStudent(p.id));
    if (ok) setStudents((list) => list.filter((x) => x.id !== p.id));
  };

  return (
    <Modal title={room.name} onClose={onClose} wide>
      <p className="muted">{room.type} · {tl(room.price)} / saat · değişiklikler otomatik kaydedilir</p>

      <section className="detail-block">
        <h3><GraduationCap size={16} /> Öğretmenler <small>{t.length}</small></h3>
        <ul className="list">
          {t.length === 0 && <li><small>Bu salona henüz öğretmen atanmadı.</small></li>}
          {teacherPages.items.map((p) => (
            <li key={p.id}>
              <Avatar name={p.name} />
              <div className="grow"><strong>{p.name}</strong><small>{p.instrument}{p.phone ? ` · ${p.phone}` : ''}</small></div>
              <button className="icon-btn" aria-label={`${p.name} sil`} onClick={() => removeTeacher(p)}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
        <Pagination {...teacherPages.pager} />
        <AddPerson label="Öğretmen" onAdd={addTeacher} />
      </section>

      <section className="detail-block">
        <h3><Users size={16} /> Öğrenciler <small>{st.length}</small></h3>
        <ul className="list">
          {st.length === 0 && <li><small>Bu salonda henüz öğrenci yok.</small></li>}
          {studentPages.items.map((p) => (
            <li key={p.id} className={p.active ? '' : 'dim'}>
              <Avatar name={p.name} />
              <div className="grow"><strong>{p.name}</strong><small>{p.instrument}{p.phone ? ` · ${p.phone}` : ''}{p.active ? '' : ' · pasif'}</small></div>
              <button className="icon-btn" aria-label={`${p.name} sil`} onClick={() => removeStudent(p)}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
        <Pagination {...studentPages.pager} />
        <AddPerson label="Öğrenci" onAdd={addStudent} />
      </section>

      <section className="detail-block">
        <h3><Music size={16} /> Enstrümanlar <small>{inst.length}</small></h3>
        <div className="chips">
          {inst.length === 0 && <small>Bu salonda enstrüman yok.</small>}
          {inst.map((i) => (
            <span key={i.id} className={`chip ${i.ok ? '' : 'dim'}`}>
              <span className="chip-icon"><InstrumentIcon kind={i.kind} size={14} /></span>
              {i.name} ×{i.count}
            </span>
          ))}
        </div>
      </section>
    </Modal>
  );
}
