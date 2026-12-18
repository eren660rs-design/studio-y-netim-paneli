// Ana sayfadaki "envanter" sayıları (salon, öğrenci, öğretmen) için kompakt kart.
// AnimatedCard ile aynı kart dilini kullanır, yalnızca daha küçüktür.
// onClick verilirse kart ilgili ekrana götüren bir düğme olur.
export default function StatCard({ icon: Icon, label, value, hint, onClick }) {
  const Tag = onClick ? 'button' : 'article';
  return (
    <Tag className="stat-card" onClick={onClick}>
      {Icon && <span className="stat-icon"><Icon size={16} /></span>}
      <span className="stat-body">
        <strong>{value}</strong>
        <span>{label}{hint && <small> · {hint}</small>}</span>
      </span>
    </Tag>
  );
}
