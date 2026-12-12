import { useState } from 'react';
import { LayoutDashboard, CalendarDays, DoorOpen, Users, Wallet, Guitar, RotateCcw } from 'lucide-react';
import './App.css';

import { getSession, logout } from './auth.js';
import { useApi } from '@/hooks/useApi.js';
import { getTodaySessions, getStudents, getTeachers, getInstruments, getPayments, getWeeklySessions, getMonthlyRevenue } from '@/services';

import DashboardLayout from '@/layouts/DashboardLayout.jsx';
import HomePage from '@/pages/HomePage.jsx';
import { Login } from '@/pages/Login.jsx';
import { Sessions } from '@/pages/Sessions.jsx';
import { Rooms } from '@/pages/Rooms.jsx';
import { People } from '@/pages/People.jsx';
import { Instruments } from '@/pages/Instruments.jsx';
import { Revenue } from '@/pages/Revenue.jsx';

const NAV = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard, page: HomePage },
  { id: 'rooms', label: 'Salonlar', icon: DoorOpen, page: Rooms },
  { id: 'sessions', label: 'Seanslar', icon: CalendarDays, page: Sessions },
  { id: 'people', label: 'Öğrenci & Öğretmen', icon: Users, page: People },
  { id: 'instruments', label: 'Enstrümanlar', icon: Guitar, page: Instruments },
  { id: 'revenue', label: 'Kazançlar & Fatura', icon: Wallet, page: Revenue },
];

// useApi'ye verilen fonksiyonlar sabit kalsın diye bileşenin dışında tanımlanır.
const loadInstruments = (options) => getInstruments({}, options);
const loadPayments = (options) => getPayments({}, options);
const EMPTY_REVENUE = { months: [], current: { month: '', total: 0 } };

export default function App() {
  const [session, setSession] = useState(getSession);
  if (!session) return <Login onLogin={setSession} />;
  return <Dashboard session={session} onLogout={() => { logout(); setSession(null); }} />;
}

function Dashboard({ session, onLogout }) {
  const [page, setPage] = useState('overview');
  const [openRoom, setOpenRoom] = useState(null);
  const [peopleTab, setPeopleTab] = useState('students');

  const sessions = useApi(getTodaySessions, []);
  const students = useApi(getStudents, []);
  const teachers = useApi(getTeachers, []);
  const instruments = useApi(loadInstruments, []);
  const payments = useApi(loadPayments, []);
  const weekly = useApi(getWeeklySessions, []);
  const revenue = useApi(getMonthlyRevenue, EMPTY_REVENUE);

  const all = [sessions, students, teachers, instruments, payments, weekly, revenue];
  const loading = all.some((x) => x.loading);
  const error = all.find((x) => x.error)?.error;
  const reloadAll = () => all.forEach((x) => x.reload());

  const current = NAV.find((n) => n.id === page);
  const Page = current.page;
  const goRoom = (id) => { setPage('rooms'); setOpenRoom(id); };
  // tab yalnızca Öğrenci & Öğretmen sayfasında kullanılır: 'students' | 'teachers'
  const goPage = (id, tab = 'students') => { setPage(id); setOpenRoom(null); setPeopleTab(tab); };
  const props = {
    sessions: sessions.data, setSessions: sessions.setData,
    students: students.data, setStudents: students.setData,
    teachers: teachers.data, setTeachers: teachers.setData,
    instruments: instruments.data, setInstruments: instruments.setData,
    payments: payments.data, setPayments: payments.setData,
    weeklySessions: weekly.data,
    monthlyRevenue: revenue.data.months,
    currentMonth: revenue.data.current,
    openRoom, setOpenRoom, goRoom, goPage, peopleTab, setPeopleTab,
  };

  let content = <Page {...props} />;
  if (error) {
    content = (
      <section className="panel">
        <h2>Veriler alınamadı</h2>
        <p className="muted">{error.message}</p>
        <button className="primary" onClick={reloadAll}><RotateCcw size={16} /> Tekrar dene</button>
      </section>
    );
  } else if (loading) {
    content = <section className="panel"><p className="muted">Yükleniyor…</p></section>;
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
    >
      {content}
    </DashboardLayout>
  );
}
