'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { CONDITIONS, GENDERS, type Doctor, type Patient } from '@/lib/types';
import { Field } from './ui';

export function DoctorForm({ initial, onDone, onCancel }: { initial?: Doctor; onDone: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({ name: initial?.name || '', specialization: initial?.specialization || '', hospital: initial?.hospital || '', phone: initial?.phone || '', email: initial?.email || '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      await api(initial ? `/doctors/${initial._id}` : '/doctors', { method: initial ? 'PUT' : 'POST', body: JSON.stringify(form) });
      onDone();
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed'); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Doctor name"><input className="input" required value={form.name} onChange={set('name')} placeholder="Dr. Ayesha Rahman" /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Specialization"><input className="input" required value={form.specialization} onChange={set('specialization')} placeholder="Cardiology" /></Field>
        <Field label="Hospital"><input className="input" required value={form.hospital} onChange={set('hospital')} placeholder="City Hospital" /></Field>
        <Field label="Phone"><input className="input" required value={form.phone} onChange={set('phone')} placeholder="+8801XXXXXXXXX" /></Field>
        <Field label="Email"><input className="input" required type="email" value={form.email} onChange={set('email')} placeholder="doctor@example.com" /></Field>
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <div className="flex justify-end gap-2 pt-1"><button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Add doctor'}</button></div>
    </form>
  );
}

export function PatientForm({ initial, doctors, fixedDoctorId, onDone, onCancel }: {
  initial?: Patient; doctors: Doctor[]; fixedDoctorId?: string; onDone: () => void; onCancel: () => void;
}) {
  const initialDoctor = fixedDoctorId || (typeof initial?.doctor === 'object' ? initial.doctor._id : initial?.doctor) || doctors[0]?._id || '';
  const [form, setForm] = useState({
    name: initial?.name || '', age: initial?.age ?? '', gender: initial?.gender || 'Male',
    phone: initial?.phone || '', condition: initial?.condition || 'Stable', diagnosis: initial?.diagnosis || '', doctor: initialDoctor,
  });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      await api(initial ? `/patients/${initial._id}` : '/patients', {
        method: initial ? 'PUT' : 'POST',
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      onDone();
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed'); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Patient name"><input className="input" required value={form.name} onChange={set('name')} placeholder="Patient full name" /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Age"><input className="input" required type="number" min={0} max={130} value={form.age} onChange={set('age')} /></Field>
        <Field label="Gender"><select className="input" value={form.gender} onChange={set('gender')}>{GENDERS.map(g => <option key={g}>{g}</option>)}</select></Field>
        <Field label="Phone"><input className="input" value={form.phone} onChange={set('phone')} placeholder="+8801XXXXXXXXX" /></Field>
        <Field label="Condition"><select className="input" value={form.condition} onChange={set('condition')}>{CONDITIONS.map(c => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <Field label="Diagnosis / note"><input className="input" value={form.diagnosis} onChange={set('diagnosis')} placeholder="e.g. Hypertension follow-up" /></Field>
      {!fixedDoctorId && (
        <Field label="Doctor">
          <select className="input" required value={form.doctor} onChange={set('doctor')}>
            <option value="">Select a doctor</option>
            {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
          </select>
        </Field>
      )}
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <div className="flex justify-end gap-2 pt-1"><button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Add patient'}</button></div>
    </form>
  );
}
