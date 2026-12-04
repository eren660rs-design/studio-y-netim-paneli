import StatCard from "../components/StatCard.jsx";
import ScheduleTable from "../components/ScheduleTable.jsx";
import { rooms, members, trainers, sessions } from "../data/stuidoData.js";

export default function HomePage() {
  return (
    <>
      <section className="stats" aria-label="stüdyo özeti">
        <StatCard label="Toplam Salon" value={rooms.length} />
        <StatCard label="Toplam Üye" value={members.length} />
        <StatCard label="Toplam Eğitmen" value={trainers.length} />
      </section>

       <section className="schedule" aria-label="bugünün ders programı">
        <h2>Bugünün Ders Programı</h2>
         <ScheduleTable rows={lessons} />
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
    </>
  );
} 