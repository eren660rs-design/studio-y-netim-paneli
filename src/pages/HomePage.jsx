import { CalendarDays, Wallet, Users, Clock3, TrendingUp, BarChart3, Clock, DoorOpen, GraduationCap, ChevronRight, Wrench, BellRing, PartyPopper } from 'lucide-react';
import StatCard from '@/components/StatCard.jsx';
import ScheduleTable from '@/components/ScheduleTable.jsx';
import { AnimatedCard } from '@/components/AnimatedCard.jsx';
import { AreaChart, BarChart } from '@/components/Charts.jsx';
import { Pagination } from '@/components/Pagination.jsx';
import { EmptyState } from '@/components/EmptyState.jsx';
import { rooms, OPEN_HOURS } from '@/data/studioData.js';
import { usePagination } from '@/hooks/usePagination.js';
import { InstrumentIcon, Progress } from './shared.jsx';
import { tl, trDate } from '@/utils.js';

export default function HomePage({ sessions, students, teachers, instruments, payments, monthlyRevenue, currentMonth, weeklySessions, goRoom, goPage }) {
  const hours = sessions.reduce((s, x) => s + Number(x.hours), 0);
  const todayTotal = sessions.reduce((s, x) => s + Number(x.price), 0);
  const pending = payments.filter((p) => !p.paid);
  const oldestPending = [...pending].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const broken = instruments.filter((i) => !i.ok);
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
      {/* Üst satır: bugünün işleyişi. Alt satır: stüdyonun envanteri. Aynı sayı iki kez gösterilmez. */}
      <section className="cards" aria-label="bugünün özeti">
        <AnimatedCard icon={CalendarDays} value={sessions.length} label="Bugünkü seans" hint={`${hours} saat · ${tl(todayTotal)}`} onClick={() => goPage('sessions')} />
        <AnimatedCard icon={Wallet} value={tl(last.total)} label={`${last.month} geliri`} hint={`${currentMonth.month} şimdiye kadar ${tl(currentMonth.total)}`} onClick={() => goPage('revenue')} />
        <AnimatedCard icon={Clock3} value={tl(pending.reduce((s, p) => s + p.amount, 0))} label="Bekleyen ödeme" hint={`${pending.length} kayıt`} onClick={() => goPage('revenue', 'bekleyen')} />
        <AnimatedCard icon={Wrench} value={broken.length} label="Bakımdaki enstrüman" hint={`${instruments.length} enstrümandan`} onClick={() => goPage('instruments')} />
      </section>

      <section className="stats" aria-label="stüdyo envanteri">
        <StatCard icon={DoorOpen} label="Salon" value={rooms.length} onClick={() => goPage('rooms')} />
        <StatCard icon={Users} label="Öğrenci" value={students.length} hint={`${students.filter((s) => s.active).length} aktif`} onClick={() => goPage('people', 'students')} />
        <StatCard icon={GraduationCap} label="Öğretmen" value={teachers.length} onClick={() => goPage('people', 'teachers')} />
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
          <AreaChart data={monthlyRevenue} x="month" y="total" format={tl} label="Aylık gelir, son 6 ay" />
        </section>
        <section className="panel">
          <div className="panel-head"><h2><BarChart3 size={17} /> Haftalık Seans</h2><small>Bu hafta</small></div>
          <BarChart data={weeklySessions} x="day" y="count" format={(v) => `${v} seans`} highlight={5} label="Bu haftanın günlük seans sayısı" />
        </section>
      </div>

      <section className="panel" aria-label="dikkat gerektirenler">
        <div className="panel-head"><h2><BellRing size={17} /> Dikkat Gerektirenler</h2><small>{pending.length + broken.length} konu</small></div>
        {pending.length + broken.length === 0
          ? <EmptyState icon={PartyPopper} title="Her şey yolunda" text="Bekleyen ödeme ya da bakımda enstrüman yok." />
          : (
            <div className="attention">
              <div>
                <h3>Bekleyen ödemeler <small>{pending.length}</small></h3>
                <ul className="list">
                  {pending.length === 0 && <li><small>Bekleyen ödeme yok.</small></li>}
                  {oldestPending.map((p) => (
                    <li key={p.id}>
                      <div className="grow"><strong>{p.client}</strong><small>{p.service} · {trDate(p.date)}</small></div>
                      <span className="amount">{tl(p.amount)}</span>
                    </li>
                  ))}
                </ul>
                {pending.length > 0 && <button type="button" className="link-btn" onClick={() => goPage('revenue', 'bekleyen')}>Tümünü gör <ChevronRight size={14} /></button>}
              </div>
              <div>
                <h3>Bakımdaki enstrümanlar <small>{broken.length}</small></h3>
                <ul className="list">
                  {broken.length === 0 && <li><small>Tüm enstrümanlar hazır.</small></li>}
                  {broken.slice(0, 4).map((i) => (
                    <li key={i.id}>
                      <span className="chip-icon"><InstrumentIcon kind={i.kind} size={14} /></span>
                      <div className="grow"><strong>{i.name}</strong><small>{rooms.find((r) => r.id === i.roomId)?.name ?? '—'}</small></div>
                    </li>
                  ))}
                </ul>
                {broken.length > 0 && <button type="button" className="link-btn" onClick={() => goPage('instruments')}>Enstrümanlara git <ChevronRight size={14} /></button>}
              </div>
            </div>
          )}
      </section>

      <section className="panel schedule" aria-label="bugünün ders programı">
        <div className="panel-head"><h2><Clock size={17} /> Bugünün Ders Programı</h2><small>{sessions.length} seans</small></div>
        {lessons.length === 0
          ? <EmptyState icon={CalendarDays} title="Bugün için seans yok" text="Yeni seansları Seanslar sayfasından ekleyebilirsin." action={{ label: 'Seans ekle', onClick: () => goPage('sessions') }} />
          : <div className="table-wrap"><ScheduleTable rows={lessonRows} /></div>}
        <Pagination {...pager} />
      </section>
    </>
  );
}
