import { useState } from 'react';

// Tek renkli (mor), hover'da değer gösteren sade grafikler.

export function AreaChart({ data, x, y, format = (v) => v, height = 220 }) {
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
    <div className="area-chart" style={{ height }} onMouseLeave={() => setHover(data.length - 1)}>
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
        <span className={`tip ${h.left > 80 ? 'right' : ''}`} style={{ left: `${h.left}%`, top: `${h.top}%` }}>
          <small>{data[hover][x]}</small> {format(data[hover][y])}
        </span>
        <div className="hit">
          {data.map((d, i) => <span key={d[x]} onMouseEnter={() => setHover(i)} />)}
        </div>
      </div>
      <div className="x-axis">{data.map((d) => <small key={d[x]}>{d[x]}</small>)}</div>
    </div>
  );
}

export function BarChart({ data, x, y, format = (v) => v, height = 220, highlight }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.map((d) => d[y]));
  return (
    <div className="bars" style={{ height }}>
      {data.map((d, i) => (
        <div key={d[x]} className="bar-col" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <div className="bar-area">
            {hover === i && <span className="tip bar-tip">{format(d[y])}</span>}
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
