// Üzerine gelince yükselen, ikonu dönen ve alt çizgisi dolan sade kart
// onClick verilirse kart ilgili ekrana götüren bir düğme olur.
export function AnimatedCard({ icon: Icon, value, label, hint, onClick }) {
  const Tag = onClick ? 'button' : 'article';
  return (
    <Tag className="a-card" onClick={onClick}>
      <div className="a-card-top">
        <p>{label}</p>
        <span className="a-card-icon"><Icon size={18} /></span>
      </div>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
      <span className="a-card-line" />
    </Tag>
  );
}
