import'./App.css';
import { studio, rooms, members, trainers, lessons } from './data/stuidoData.js';
import AppFooter from './components/AppFotter.jsx';
import Toolbar from './components/Toolbar.jsx';
import StatCard from './components/StatCard.jsx';


export default function App() {
  return (
    <main className="dashboard">
      <header>
        <p>{studio.name}</p>
        <h1 className="title"> Yönetim Paneli</h1>
      </header>
      <section className="stats" aria-label="stüdyo özeti">
        <StatCard label="Toplam Salon" value={rooms.length} />
        <StatCard label="Toplam Üye" value={members.length} />
        <StatCard label="Toplam Eğitmen" value={trainers.length} />
      </section>

       <section className="schedule" aria-label="bugünün ders programı">
        <h2>Bugünün Ders Programı</h2>
        <table>
          <thead>
            <tr>
              <th>Saat</th>
              <th>Ders</th>
              <th>Salon</th>
              <th>Eğitmen</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((lesson) => (
              <tr key={lesson.id}>
                <td>{lesson.time}</td>
                <td>{lesson.name}</td>
                <td>{lesson.room}</td>
                <td>{lesson.trainer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>


      <Toolbar />
      <AppFooter />
    </main>
  );

}