import { useEffect, useState } from 'react';
import { LayoutDashboard, CalendarDays, DoorOpen, Users, Wallet, Guitar, RotateCcw } from 'lucide-react';
import './App.css';

import { getSession, logout } from './auth.js';
import { useApi } from '@/hooks/useApi.js';
import { useHashRoute } from '@/hooks/useHashRoute.js';
import { useTheme } from '@/hooks/useTheme.js';
import { FeedbackHost } from '@/components/FeedbackHost.jsx';
import { PageSkeleton } from '@/components/Skeleton.jsx';
import { rooms, studio } from '@/data/studioData.js';
import { getTodaySessions, getStudents, getTeachers, getInstruments, getPayments, getWeeklySessions, getMonthlyRevenue } from '@/services';

import DashboardLayout from '@/layouts/DashboardLayout.jsx';
import HomePage from '@/pages/HomePage.jsx';
import { Login } from '@/pages/Login.jsx';
import { Sessions } from '@/pages/Sessions.jsx';
import { Rooms } from '@/pages/Rooms.jsx';
import { People } from '@/pages/People.jsx';
import { Instruments } from '@/pages/Instruments.jsx';
import { Revenue } from '@/pages/Revenue.jsx';

// needs: sayfanın açılması için hangi verilerin yüklenmiş olması gerektiği.
// Böylece bir sayfa, ilgisiz bir isteğin bitmesini beklemez.
const NAV = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard, page: HomePage, needs: ['sessions', 'students', 'teachers', 'instruments', 'payments', 'weekly', 'revenue'] },
  { id: 'rooms', label: 'Salonlar', icon: DoorOpen, page: Rooms, needs: ['sessions', 'students', 'teachers', 'instruments'] },
  { id: 'sessions', label: 'Seanslar', icon: CalendarDays, page: Sessions, needs: ['sessions', 'students', 'teachers', 'payments'] },
  { id: 'people', label: 'Öğrenci & Öğretmen', icon: Users, page: People, needs: ['students', 'teachers'] },
  { id: 'instruments', label: 'Enstrümanlar', icon: Guitar, page: Instruments, needs: ['instruments'] },
  { id: 'revenue', label: 'Kazançlar & Fatura', icon: Wallet, page: Revenue, needs: ['payments', 'students', 'revenue'] },
];

// useApi'ye verilen fonksiyonlar sabit kalsın diye bileşenin dışında tanımlanır.
const loadInstruments = (options) => getInstruments({}, options);
const loadPayments = (options) => getPayments({}, options);
const EMPTY_REVENUE = { months: [], current: { month: '', total: 0 } };

export default function App() {
  const [session, setSession] = useState(getSession);
  return (
    <>
      {session
        ? <Dashboard session={session} onLogout={() => { logout(); setSession(null); }} />
        : <Login onLogin={setSession} />}
      <FeedbackHost />
    </>
  );
}

function Dashboard({ session, onLogout }) {
  // Hangi sayfa/salon/sekmenin açık olduğu adres çubuğundan okunur (#/rooms/gitar gibi).
  const [route, navigate] = useHashRoute();
  const current = NAV.find((n) => n.id === route.page) ?? NAV[0];
  const page = current.id;
  const openRoom = page === 'rooms' && rooms.some((r) => r.id === route.sub) ? route.sub : null;
  const [theme, toggleTheme] = useTheme();
  // tab yalnızca Öğrenci & Öğretmen sayfasında kullanılır: 'students' | 'teachers'
  const peopleTab = page === 'people' && route.sub === 'teachers' ? 'teachers' : 'students';

  useEffect(() => {
    document.title = `${current.label} · ${studio.name}`;
    window.scrollTo(0, 0);
  }, [current]);

  const sessions = useApi(getTodaySessions, []);
  const students = useApi(getStudents, []);
  const teachers = useApi(getTeachers, []);
  const instruments = useApi(loadInstruments, []);
  const payments = useApi(loadPayments, []);
  const weekly = useApi(getWeeklySessions, []);
  const revenue = useApi(getMonthlyRevenue, EMPTY_REVENUE);

  const apis = { sessions, students, teachers, instruments, payments, weekly, revenue };
  const needed = current.needs.map((k) => apis[k]);
  const loading = needed.some((x) => x.loading);
  const error = needed.find((x) => x.error)?.error;
  const reloadAll = () => Object.values(apis).forEach((x) => x.reload());

  const Page = current.page;
  const goRoom = (id) => navigate('rooms', id);
  const setOpenRoom = (id) => navigate('rooms', id ?? '');
  // sub: sayfanın alt durumu (öğretmen sekmesi, ödeme filtresi vb.); öğrenciler varsayılan sekme olduğu için adrese yazılmaz.
  const goPage = (id, sub = '') => navigate(id, sub === 'students' ? '' : sub);
  const setPeopleTab = (tab) => goPage('people', tab);
  const props = {
    sessions: sessions.data, setSessions: sessions.setData,
    students: students.data, setStudents: students.setData,
    teachers: teachers.data, setTeachers: teachers.setData,
    instruments: instruments.data, setInstruments: instruments.setData,
    payments: payments.data, setPayments: payments.setData,
    weeklySessions: weekly.data,
    monthlyRevenue: revenue.data.months,
    currentMonth: revenue.data.current,
    openRoom, setOpenRoom, goRoom, goPage, peopleTab, setPeopleTab, sub: route.sub,
  };

  let content = <Page {...props} />;
  if (error) {
    content = (
      <section className="panel error-panel" role="alert">
        <h2>Veriler alınamadı</h2>
        <p className="muted">{error.message}. Sunucunun çalıştığından emin olup tekrar dene.</p>
        <button className="primary" onClick={reloadAll}><RotateCcw size={16} /> Tekrar dene</button>
      </section>
    );
  } else if (loading) {
    content = <PageSkeleton />;
  }

  return (
    <DashboardLayout
      nav={NAV}
      page={page}
      title={current.label}
      onSelect={(id) => goPage(id)}
      session={session}
      onReset={reloadAll}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {content}
    </DashboardLayout>
  );
}
