export default function ScheduleTable({rows}) {
    return (
        <table className="responsive">
            <thead><tr>
                <th>Saat</th>
                <th>Ders</th>
                <th>Salon</th>
                <th>Eğitmen</th>
            </tr></thead>
            <tbody>
                {rows.map((s) => (
                    <tr key={s.id}>
                        <td className="mono" data-label="Saat">{s.time}</td>
                        <td data-label="Ders">{s.name}</td>
                        <td data-label="Salon">{s.room}</td>
                        <td data-label="Eğitmen">{s.trainer}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
