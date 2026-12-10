'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Shell from '@/components/Shell';
import { DoctorForm, PatientForm } from '@/components/Forms';
import { ConditionBadge, Modal, PaginationBar, StateBox } from '@/components/ui';
import { api, fmtDate, queryString } from '@/lib/api';
import type { Doctor, Paginated, Patient } from '@/lib/types';

export default function DoctorsPage() {
  const [rows, setRows] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [search, setSearch] = useState(''); const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const [filters, setFilters] = useState<{ specializations: string[]; hospitals: string[] }>({ specializations: [], hospitals: [] });
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false); const [editing, setEditing] = useState<Doctor | undefined>();
  const [selected, setSelected] = useState<Doctor | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (page = 1) => {
    setLoading(true); setError('');
    try {
      const res = await api<Paginated<Doctor>>(`/doctors${queryString({ page, limit: 8, search, specialization, hospital, from, to })}`);
      setRows(res.data); setPagination(res.pagination);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load'); } finally { setLoading(false); }
  }, [search, specialization, hospital, from, to]);

  useEffect(() => { api<{ data: typeof filters }>('/doctors/filters').then(r => setFilters(r.data)).catch(() => {}); }, []);
  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => load(1), 300);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [load]);

  async function remove(d: Doctor) {
    if (!confirm(`Delete ${d.name} and all their patients?`)) return;
    await api(`/doctors/${d._id}`, { method: 'DELETE' }); load(pagination.page);
  }

  return (
    <Shell title="Doctors" subtitle="Search, filter and manage doctors and their patients">
      <div className="card mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input className="input xl:col-span-2" placeholder="Search name, hospital, email…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="input" value={specialization} onChange={e => setSpecialization(e.target.value)}>
            <option value="">All specializations</option>{filters.specializations.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="input" value={hospital} onChange={e => setHospital(e.target.value)}>
            <option value="">All hospitals</option>{filters.hospitals.map(h => <option key={h}>{h}</option>)}
          </select>
          <input className="input" type="date" aria-label="Added from" value={from} onChange={e => setFrom(e.target.value)} />
          <input className="input" type="date" aria-label="Added to" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="mt-3 flex justify-end">
          <button className="btn-primary" onClick={() => { setEditing(undefined); setFormOpen(true); }}>+ Add doctor</button>
        </div>
      </div>

      {error && <StateBox kind="error" message={error} />}
      {loading && <StateBox kind="loading" message="" />}
      {!loading && !error && rows.length === 0 && <StateBox kind="empty" message="No doctors match these filters." />}
      {!loading && rows.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Specialization</th><th className="px-4 py-3">Hospital</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Patients</th><th className="px-4 py-3">Added</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(d => (
                  <tr key={d._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{d.name}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{d.specialization}</span></td>
                    <td className="px-4 py-3 text-slate-600">{d.hospital}</td>
                    <td className="px-4 py-3 text-slate-600">{d.phone}<span className="block text-xs text-slate-400">{d.email}</span></td>
                    <td className="px-4 py-3 font-semibold">{d.patientCount ?? 0}</td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(d.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => setSelected(d)}>Patients</button>
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => { setEditing(d); setFormOpen(true); }}>Edit</button>
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs !text-rose-600" onClick={() => remove(d)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar {...pagination} onPage={load} />
        </div>
      )}

      {formOpen && (
        <Modal title={editing ? 'Edit doctor' : 'Add doctor'} onClose={() => setFormOpen(false)}>
          <DoctorForm initial={editing} onCancel={() => setFormOpen(false)} onDone={() => { setFormOpen(false); load(pagination.page); }} />
        </Modal>
      )}
      {selected && <DoctorPatients doctor={selected} onClose={() => { setSelected(null); load(pagination.page); }} />}
    </Shell>
  );
}

function DoctorPatients({ doctor, onClose }: { doctor: Doctor; onClose: () => void }) {
  const [rows, setRows] = useState<Patient[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await api<Paginated<Patient>>(`/doctors/${doctor._id}/patients${queryString({ page, limit: 6 })}`);
      setRows(res.data); setPagination(res.pagination);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); } finally { setLoading(false); }
  }, [doctor._id]);
  useEffect(() => { load(1); }, [load]);

  async function remove(p: Patient) {
    if (!confirm(`Remove ${p.name} from ${doctor.name}'s patient list?`)) return;
    await api(`/patients/${p._id}`, { method: 'DELETE' }); load(pagination.page);
  }

  return (
    <Modal title={`${doctor.name} — Patients`} onClose={onClose}>
      <p className="mb-3 text-sm text-slate-500">{doctor.specialization} · {doctor.hospital}</p>
      {adding ? (
        <PatientForm doctors={[doctor]} fixedDoctorId={doctor._id} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); load(1); }} />
      ) : (
        <>
          <button className="btn-primary mb-3 w-full" onClick={() => setAdding(true)}>+ Add patient under this doctor</button>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {loading && <p className="py-6 text-center text-sm text-slate-500">Loading…</p>}
          {!loading && rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No patients under this doctor yet.</p>}
          <ul className="divide-y divide-slate-100">
            {rows.map(p => (
              <li key={p._id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{p.name} <span className="font-normal text-slate-400">· {p.age} yrs · {p.gender}</span></p>
                  <p className="truncate text-xs text-slate-500">{p.diagnosis || '—'} · {fmtDate(p.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <ConditionBadge value={p.condition} />
                  <button className="btn-ghost !px-2 !py-1 text-xs !text-rose-600" onClick={() => remove(p)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          {pagination.total > 0 && <PaginationBar {...pagination} onPage={load} />}
        </>
      )}
    </Modal>
  );
}
