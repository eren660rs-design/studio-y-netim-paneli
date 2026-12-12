import { CalendarDays, Wallet, Users, Clock3, TrendingUp, BarChart3, Clock, DoorOpen, GraduationCap, ChevronRight } from 'lucide-react';
import StatCard from '@/components/StatCard.jsx';
import ScheduleTable from '@/components/ScheduleTable.jsx';
import { AnimatedCard } from '@/components/AnimatedCard.jsx';
import { AreaChart, BarChart } from '@/components/Charts.jsx';
import { Pagination } from '@/components/Pagination.jsx';
import { Marquee } from '@/components/Marquee.jsx';
import { rooms, OPEN_HOURS } from '@/data/studioData.js';
import { usePagination } from '@/hooks/usePagination.js';
import { InstrumentIcon, Progress } from './shared.jsx';
import { tl } from '@/utils.js';

export default function HomePage({ sessions, students, teachers, instruments, payments, monthlyRevenue, currentMonth, weeklySessions, goRoom, goPage }) {
  const hours = sessions.reduce((s, x) => s + Number(x.hours), 0);
  const todayTotal = sessions.reduce((s, x) => s + Number(x.price), 0);
  const pending = payments.filter((p) => !p.paid);
  const last = monthlyRevenue.at(-1) ?? { month: '', total: 0 };

  // ScheduleTable'ın beklediği biçim: saat, ders, salon, eğitmen
  const lessons = sessions.map((s) => ({
    id: s.id,
    time: s.time,
    name: `${s.student} · ${s.type}`,
    room: rooms.find((r) => r.id === s.roomId)?.name ?? '—',
    trainer: s.teacher,
  }));

  const { items: lessonRows, pager } = usePagination(lessons);

  return (
    <>
      <section className="stats" aria-label="stüdyo özeti">
        <StatCard label="Toplam Salon" value={rooms.length} onClick={() => goPage('rooms')} />
        <StatCard label="Toplam Öğrenci" value={students.length} onClick={() => goPage('people', 'students')} />
        <StatCard label="Toplam Öğretmen" value={teachers.length} onClick={() => goPage('people', 'teachers')} />
      </section>

      <section className="cards">
        <AnimatedCard icon={CalendarDays} value={sessions.length} label="Bugünkü seans" hint={`${hours} saat · ${tl(todayTotal)}`} onClick={() => goPage('sessions')} />
        <AnimatedCard icon={Users} value={students.filter((s) => s.active).length} label="Aktif öğrenci" hint={`${teachers.length} öğretmen`} onClick={() => goPage('people', 'students')} />
        <AnimatedCard icon={Wallet} value={tl(last.total)} label={`${last.month} geliri`} hint={`${currentMonth.month} şimdiye kadar ${tl(currentMonth.total)}`} onClick={() => goPage('revenue')} />
        <AnimatedCard icon={Clock3} value={tl(pending.reduce((s, p) => s + p.amount, 0))} label="Bekleyen ödeme" hint={`${pending.length} kayıt`} onClick={() => goPage('revenue')} />
      </section>

      <section className="panel">
        <div className="panel-head"><h2><DoorOpen size={17} /> Salonlar</h2><small>Detay için tıkla</small></div>
        <div className="mini-rooms">
          {rooms.map((r) => {
            const t = teachers.filter((x) => x.roomId === r.id);
            const st = students.filter((x) => x.roomId === r.id).length;
            const h = sessions.filter((s) => s.roomId === r.id).reduce((sum, s) => sum + Number(s.hours), 0);
            return (
              <button key={r.id} className="mini-room" onClick={() => goRoom(r.id)}>
                <div className="mini-room-top"><strong>{r.name}</strong><ChevronRight size={15} /></div>
                <small><GraduationCap size={13} /> {t[0]?.name ?? 'Öğretmen yok'}{t.length > 1 ? ` +${t.length - 1}` : ''}</small>
                <small><Users size={13} /> {st} öğrenci</small>
                <Progress value={h} max={OPEN_HOURS} />
              </button>
            );
          })}
        </div>
      </section>

      <div className="split">
        <section className="panel">
          <div className="panel-head"><h2><TrendingUp size={17} /> Aylık Gelir</h2><small>Son 6 ay</small></div>
          <AreaChart data={monthlyRevenue} x="month" y="total" format={tl} />
        </section>
        <section className="panel">
          <div className="panel-head"><h2><BarChart3 size={17} /> Haftalık Seans</h2><small>Bu hafta</small></div>
          <BarChart data={weeklySessions} x="day" y="count" format={(v) => `${v} seans`} highlight={5} />
        </section>
      </div>

      <section className="panel marquee-panel">
        <span className="marquee-label">Enstrümanlar</span>
        <Marquee duration={40}>
          {instruments.map((i) => (
            <span key={i.id} className="chip"><span className="chip-icon"><InstrumentIcon kind={i.kind} size={14} /></span>{i.name}</span>
          ))}
        </Marquee>
      </section>

      <section className="panel schedule" aria-label="bugünün ders programı">
        <div className="panel-head"><h2><Clock size={17} /> Bugünün Ders Programı</h2><small>{sessions.length} seans</small></div>
        {lessons.length === 0
          ? <small>Bugün için seans yok.</small>
          : <div className="table-wrap"><ScheduleTable rows={lessonRows} /></div>}
        <Pagination {...pager} />
      </section>
    </>
  );
}
