import { useState } from 'react';

// Tek renkli (mor), hover'da değer gösteren sade grafikler.
// Değerler fareyle, dokunarak (pointer) ve klavyede ok tuşlarıyla okunabilir;
// ekran okuyucular için tüm değerler gizli bir listede de verilir.

// ←/→ ile seçili noktayı kaydırır, Home/End ile başa/sona gider.
function stepKey(e, index, length, set) {
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, ArrowUp: index + 1, ArrowDown: index - 1, Home: 0, End: length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  set(Math.max(0, Math.min(length - 1, next)));
}

function SrValues({ data, x, y, format }) {
  return <ul className="sr-only">{data.map((d) => <li key={d[x]}>{d[x]}: {format(d[y])}</li>)}</ul>;
}

export function AreaChart({ data, x, y, format = (v) => v, height = 220, label = 'Grafik' }) {
  const [hover, setHover] = useState(data.length - 1);
  const max = Math.max(...data.map((d) => d[y])) * 1.15;
  const pts = data.map((d, i) => ({
    left: (i / (data.length - 1)) * 100,
    top: 100 - (d[y] / max) * 100,
  }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.left},${p.top}`).join(' ');
  const area = `${line} L100,100 L0,100 Z`;
  const h = pts[hover];

  return (
    <div
      className="area-chart chart-focus" style={{ height }} tabIndex={0} role="group"
      aria-label={`${label}. Değerler arasında ok tuşlarıyla gezin.`}
      onMouseLeave={() => setHover(data.length - 1)}
      onKeyDown={(e) => stepKey(e, hover, data.length, setHover)}
    >
      <SrValues data={data} x={x} y={y} format={format} />
      <div className="plot">
        {[25, 50, 75].map((g) => <span key={g} className="grid-line" style={{ top: `${g}%` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#areaFill)" />
          <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span className="crosshair" style={{ left: `${h.left}%` }} />
        <span className="dot" style={{ left: `${h.left}%`, top: `${h.top}%` }} />
        <span className={`tip ${h.left > 80 ? 'right' : ''}`} style={{ left: `${h.left}%`, top: `${h.top}%` }} aria-live="polite">
          <small>{data[hover][x]}</small> {format(data[hover][y])}
        </span>
        <div className="hit">
          {data.map((d, i) => <span key={d[x]} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} />)}
        </div>
      </div>
      <div className="x-axis">{data.map((d) => <small key={d[x]}>{d[x]}</small>)}</div>
    </div>
  );
}

export function BarChart({ data, x, y, format = (v) => v, height = 220, highlight, label = 'Grafik' }) {
  const [hover, setHover] = useState(null);
  // Tüm değerler 0 olsa da 0'a bölünmesin.
  const max = Math.max(1, ...data.map((d) => d[y]));
  return (
    <div
      className="bars chart-focus" style={{ height }} tabIndex={0} role="group"
      aria-label={`${label}. Değerler arasında ok tuşlarıyla gezin.`}
      onKeyDown={(e) => stepKey(e, hover ?? -1, data.length, setHover)}
      onBlur={() => setHover(null)}
    >
      <SrValues data={data} x={x} y={y} format={format} />
      {data.map((d, i) => (
        <div key={d[x]} className={`bar-col ${hover === i ? 'on' : ''}`} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}>
          <div className="bar-area">
            {hover === i && <span className="tip bar-tip" aria-live="polite">{d[x]} · {format(d[y])}</span>}
            <span className={`bar ${i === highlight ? 'hl' : ''}`} style={{ height: `${(d[y] / max) * 100}%` }} />
          </div>
          <small>{d[x]}</small>
        </div>
      ))}
    </div>
  );
}

export function HBars({ data, label, value, format = (v) => v }) {
  const max = Math.max(...data.map((d) => d[value]));
  const total = data.reduce((s, d) => s + d[value], 0);
  return (
    <ul className="hbars">
      {data.map((d) => (
        <li key={d[label]}>
          <div className="hbar-head">
            <span>{d[label]}</span>
            <span><strong>{format(d[value])}</strong> <small>%{Math.round((d[value] / total) * 100)}</small></span>
          </div>
          <div className="hbar-track"><span style={{ width: `${(d[value] / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
