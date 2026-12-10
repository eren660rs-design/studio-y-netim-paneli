import { useState } from 'react';
import { LayoutDashboard, CalendarDays, DoorOpen, Users, Wallet, Guitar } from 'lucide-react';
import './App.css';

import * as seed from './data/stuidoData.js';
import { getSession, logout } from './auth.js';

import DashboardLayout from './layouts/DashboardLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import { Login } from './pages/Login.jsx';
import { Sessions } from './pages/Sessions.jsx';
import { Rooms } from './pages/Rooms.jsx';
import { People } from './pages/People.jsx';
import { Instruments } from './pages/Instruments.jsx';
import { Revenue } from './pages/Revenue.jsx';
import { useStored } from './utils.js';

const NAV = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard, page: HomePage },
  { id: 'rooms', label: 'Salonlar', icon: DoorOpen, page: Rooms },
  { id: 'sessions', label: 'Seanslar', icon: CalendarDays, page: Sessions },
  { id: 'people', label: 'Öğrenci & Öğretmen', icon: Users, page: People },
  { id: 'instruments', label: 'Enstrümanlar', icon: Guitar, page: Instruments },
  { id: 'revenue', label: 'Kazançlar & Fatura', icon: Wallet, page: Revenue },
];

const KEYS = ['sessions', 'students', 'teachers', 'instruments', 'payments'];

export default function App() {
  const [session, setSession] = useState(getSession);
  if (!session) return <Login onLogin={setSession} />;
  return <Dashboard session={session} onLogout={() => { logout(); setSession(null); }} />;
}

function Dashboard({ session, onLogout }) {
  const [page, setPage] = useState('overview');
  const [openRoom, setOpenRoom] = useState(null);
  const [sessions, setSessions] = useStored('ms2-sessions', seed.sessions);
  const [students, setStudents] = useStored('ms2-students', seed.students);
  const [teachers, setTeachers] = useStored('ms2-teachers', seed.teachers);
  const [instruments, setInstruments] = useStored('ms2-instruments', seed.instruments);
  const [payments, setPayments] = useStored('ms2-payments', seed.payments);

  const current = NAV.find((n) => n.id === page);
  const Page = current.page;
  const goRoom = (id) => { setPage('rooms'); setOpenRoom(id); };
  const selectPage = (id) => { setPage(id); setOpenRoom(null); };
  const props = {
    sessions, setSessions, students, setStudents, teachers, setTeachers,
    instruments, setInstruments, payments, setPayments, openRoom, setOpenRoom, goRoom,
  };

  const resetData = () => {
    if (!window.confirm('Tüm değişiklikler silinip örnek verilere dönülsün mü?')) return;
    try { KEYS.forEach((k) => localStorage.removeItem(`ms2-${k}`)); } catch { /* yok say */ }
    location.reload();
  };

  return (
    <DashboardLayout
      nav={NAV}
      page={page}
      title={current.label}
      onSelect={selectPage}
      session={session}
      onReset={resetData}
      onLogout={onLogout}
    >
      <Page {...props} />
    </DashboardLayout>
  );
}
