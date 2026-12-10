'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Shell from '@/components/Shell';
import { PatientForm } from '@/components/Forms';
import { ConditionBadge, Modal, PaginationBar, StateBox } from '@/components/ui';
import { api, fmtDate, queryString } from '@/lib/api';
import { CONDITIONS, GENDERS, type Doctor, type Paginated, type Patient } from '@/lib/types';

export default function PatientsPage() {
  const [rows, setRows] = useState<Patient[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [search, setSearch] = useState(''); const [condition, setCondition] = useState('');
  const [gender, setGender] = useState(''); const [doctorId, setDoctorId] = useState('');
  const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false); const [editing, setEditing] = useState<Patient | undefined>();
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (page = 1) => {
    setLoading(true); setError('');
    try {
      const res = await api<Paginated<Patient>>(`/patients${queryString({ page, limit: 8, search, condition, gender, doctor: doctorId, from, to })}`);
      setRows(res.data); setPagination(res.pagination);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load'); } finally { setLoading(false); }
  }, [search, condition, gender, doctorId, from, to]);

  useEffect(() => {
    api<Paginated<Doctor>>('/doctors?limit=100&sort=name&order=asc').then(r => setDoctors(r.data)).catch(() => {});
  }, []);
  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => load(1), 300);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [load]);

  async function remove(p: Patient) {
    if (!confirm(`Delete patient ${p.name}?`)) return;
    await api(`/patients/${p._id}`, { method: 'DELETE' }); load(pagination.page);
  }

  return (
    <Shell title="Patients" subtitle="All patients across every doctor — search, filter, edit or delete">
      <div className="card mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <input className="input" placeholder="Search name, diagnosis, phone…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="input" value={condition} onChange={e => setCondition(e.target.value)}>
            <option value="">All conditions</option>{CONDITIONS.map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="input" value={doctorId} onChange={e => setDoctorId(e.target.value)}>
            <option value="">All doctors</option>{doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select className="input" value={gender} onChange={e => setGender(e.target.value)}>
            <option value="">All genders</option>{GENDERS.map(g => <option key={g}>{g}</option>)}
          </select>
          <input className="input" type="date" aria-label="Added from" value={from} onChange={e => setFrom(e.target.value)} />
          <input className="input" type="date" aria-label="Added to" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="mt-3 flex justify-end">
          <button className="btn-primary" onClick={() => { setEditing(undefined); setFormOpen(true); }}>+ Add patient</button>
        </div>
      </div>

      {error && <StateBox kind="error" message={error} />}
      {loading && <StateBox kind="loading" message="" />}
      {!loading && !error && rows.length === 0 && <StateBox kind="empty" message="No patients match these filters." />}
      {!loading && rows.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">Patient</th><th className="px-4 py-3">Age / Gender</th><th className="px-4 py-3">Condition</th><th className="px-4 py-3">Diagnosis</th><th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Added</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.name}<span className="block text-xs font-normal text-slate-400">{p.phone}</span></td>
                    <td className="px-4 py-3 text-slate-600">{p.age} · {p.gender}</td>
                    <td className="px-4 py-3"><ConditionBadge value={p.condition} /></td>
                    <td className="px-4 py-3 text-slate-600">{p.diagnosis || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{typeof p.doctor === 'object' ? <>{p.doctor.name}<span className="block text-xs text-slate-400">{p.doctor.specialization}</span></> : '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => { setEditing(p); setFormOpen(true); }}>Edit</button>
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs !text-rose-600" onClick={() => remove(p)}>Delete</button>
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
        <Modal title={editing ? 'Edit patient' : 'Add patient'} onClose={() => setFormOpen(false)}>
          <PatientForm initial={editing} doctors={doctors} onCancel={() => setFormOpen(false)} onDone={() => { setFormOpen(false); load(pagination.page); }} />
        </Modal>
      )}
    </Shell>
  );
}
