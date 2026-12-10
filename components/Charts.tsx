'use client';
import { memo, useMemo } from 'react';

const COLORS = ['#0e9f7a', '#2563eb', '#f59e0b', '#e11d48', '#7c3aed', '#0891b2', '#65a30d', '#db2777'];

/** Lightweight SVG area/line chart — no chart library needed. */
export const TrendChart = memo(function TrendChart({ data }: { data: { date: string; patients: number }[] }) {
  const { points, area, max } = useMemo(() => {
    const w = 720, h = 220, pad = 28;
    const max = Math.max(1, ...data.map(d => d.patients));
    const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1), h - pad - (d.patients / max) * (h - pad * 2)] as const);
    const points = pts.map(p => p.join(',')).join(' ');
    const area = `${pad},${h - pad} ${points} ${w - pad},${h - pad}`;
    return { points, area, max };
  }, [data]);
  return (
    <svg viewBox="0 0 720 220" className="h-auto w-full" role="img" aria-label="Patients added in the last 30 days">
      {[0.25, 0.5, 0.75, 1].map(f => (
        <g key={f}>
          <line x1="28" x2="692" y1={220 - 28 - f * 164} y2={220 - 28 - f * 164} stroke="#e2e8f0" strokeDasharray="4 4" />
          <text x="2" y={224 - 28 - f * 164} fontSize="11" fill="#94a3b8">{Math.round(max * f)}</text>
        </g>
      ))}
      <polygon points={area} fill="#0e9f7a" opacity="0.14" />
      <polyline points={points} fill="none" stroke="#0e9f7a" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <text x="28" y="214" fontSize="11" fill="#94a3b8">{data[0]?.date.slice(5)}</text>
      <text x="650" y="214" fontSize="11" fill="#94a3b8">{data[data.length - 1]?.date.slice(5)}</text>
    </svg>
  );
});

export const BarList = memo(function BarList({ data, unit }: { data: { name: string; value: number }[]; unit: string }) {
  const max = Math.max(1, ...data.map(d => d.value));
  if (!data.length) return <p className="text-sm text-slate-500">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={d.name}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-medium text-slate-700">{d.name}</span><span className="text-slate-500">{d.value} {unit}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: COLORS[i % COLORS.length] }} />
          </div>
        </li>
      ))}
    </ul>
  );
});

export const DonutChart = memo(function DonutChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  let acc = 0;
  const r = 70, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 180 180" className="h-40 w-40 shrink-0" role="img" aria-label="Patient condition distribution">
        <circle cx="90" cy="90" r={r} fill="none" stroke="#e2e8f0" strokeWidth="22" />
        {data.map((d, i) => {
          const frac = d.value / total;
          const el = (
            <circle key={d.name} cx="90" cy="90" r={r} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="22"
              strokeDasharray={`${frac * c} ${c}`} strokeDashoffset={-acc * c} transform="rotate(-90 90 90)" />
          );
          acc += frac;
          return el;
        })}
        <text x="90" y="88" textAnchor="middle" fontSize="24" fontWeight="700" fill="#0f172a">{total}</text>
        <text x="90" y="108" textAnchor="middle" fontSize="11" fill="#64748b">patients</text>
      </svg>
      <ul className="min-w-40 flex-1 space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />{d.name}</span>
            <span className="font-semibold text-slate-700">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
