// Üzerine gelince yükselen, ikonu dönen ve alt çizgisi dolan sade kart
export function AnimatedCard({ icon: Icon, value, label, hint }) {
  return (
    <article className="a-card">
      <div className="a-card-top">
        <p>{label}</p>
        <span className="a-card-icon"><Icon size={18} /></span>
      </div>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
      <span className="a-card-line" />
    </article>
  );
}
