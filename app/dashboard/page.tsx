'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { BarList, DonutChart, TrendChart } from '@/components/Charts';
import { ConditionBadge, StateBox } from '@/components/ui';
import { api, fmtDate } from '@/lib/api';
import type { DashboardData } from '@/lib/types';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<{ data: DashboardData }>('/dashboard/stats').then(r => setData(r.data)).catch(e => setError(e.message));
  }, []);

  const cards = data ? [
    { label: 'Total Doctors', value: data.totals.totalDoctors, icon: '✚', cls: 'bg-brand-50 text-brand-700' },
    { label: 'Total Patients', value: data.totals.totalPatients, icon: '♥', cls: 'bg-rose-50 text-rose-600' },
    { label: 'Patients (7 days)', value: data.totals.patientsLast7, icon: '↗', cls: 'bg-sky-50 text-sky-700' },
    { label: 'Patients (30 days)', value: data.totals.patientsLast30, icon: '▦', cls: 'bg-amber-50 text-amber-700' },
  ] : [];

  return (
    <Shell title="Dashboard" subtitle="Overview of doctors, patients and recent activity">
      {error && <StateBox kind="error" message={error} />}
      {!data && !error && <StateBox kind="loading" message="" />}
      {data && (
        <div className="space-y-5">
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(c => (
              <div key={c.label} className="card flex items-center gap-3 p-4">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${c.cls}`}>{c.icon}</span>
                <span><span className="block text-2xl font-bold text-slate-900">{c.value}</span><span className="block text-xs text-slate-500">{c.label}</span></span>
              </div>
            ))}
          </section>

          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Patients added — last 30 days</h2>
              <span className="text-xs text-slate-500">Today: {data.totals.patientsToday}</span>
            </div>
            <TrendChart data={data.last30Days} />
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="mb-4 font-bold text-slate-900">Patients per doctor</h2>
              <BarList unit="patients" data={data.patientsPerDoctor.map(d => ({ name: `${d.name} · ${d.specialization}`, value: d.patients }))} />
            </div>
            <div className="card p-5">
              <h2 className="mb-4 font-bold text-slate-900">Patient conditions</h2>
              <DonutChart data={data.byCondition} />
            </div>
            <div className="card p-5">
              <h2 className="mb-4 font-bold text-slate-900">Doctors by specialization</h2>
              <BarList unit="doctors" data={data.bySpecialization} />
            </div>
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Recent patients</h2>
                <Link href="/patients" className="text-sm font-medium text-brand-700 hover:underline">View all</Link>
              </div>
              <ul className="divide-y divide-slate-100">
                {data.recentPatients.map(p => (
                  <li key={p._id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{p.name}</p>
                      <p className="truncate text-xs text-slate-500">{typeof p.doctor === 'object' ? p.doctor.name : ''} · {fmtDate(p.createdAt)}</p>
                    </div>
                    <ConditionBadge value={p.condition} />
                  </li>
                ))}
                {!data.recentPatients.length && <li className="py-4 text-sm text-slate-500">No patients yet.</li>}
              </ul>
            </div>
          </section>
        </div>
      )}
    </Shell>
  );
}
