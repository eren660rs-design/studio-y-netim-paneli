import'./App.css';
import { studio, rooms, members, trainers, lessons } from './data/stuidoData.js';


export default function App() {
  return (
    <main className="dashboard">
      <header>
        <p>{studio.name}</p>
        <h1 className="title"> Yönetim Paneli</h1>
      </header>
      <section className="stats" aria-label="stüdyo özeti">
        <article><strong>{rooms.length}</strong><p>salon</p></article>
        <article><strong>{members.length}</strong><p>Üye</p></article>
        <article><strong>{trainers.length}</strong><p>Eğitmen</p></article>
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
    </main>
  );

}