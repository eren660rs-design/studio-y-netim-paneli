// onClick verilirse kart ilgili ekrana götüren bir düğme olur.
export default function StatCard({ label, value, onClick }) {
  const Tag = onClick ? 'button' : 'article';
  return (
    <Tag className="stat-card" onClick={onClick}>
      <strong>{value}</strong>
      <p>{label}</p>
    </Tag>
  );
}
