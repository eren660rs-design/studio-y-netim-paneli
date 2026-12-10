// badtz-ui Marquee'nin Tailwind'siz sade sürümü (aynı props: direction, repeat, duration)
export function Marquee({ children, direction = 'left', repeat = 4, duration = 30, className = '' }) {
  return (
    <div className={`marquee ${className}`} style={{ '--duration': `${duration}s`, '--gap': '12px' }}>
      {Array.from({ length: repeat }, (_, i) => (
        <div key={i} className={`marquee-track ${direction}`} aria-hidden={i > 0}>
          {children}
        </div>
      ))}
    </div>
  );
}
