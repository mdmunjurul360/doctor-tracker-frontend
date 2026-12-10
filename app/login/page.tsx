'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, TOKEN_KEY, USER_KEY } from '@/lib/api';
import type { User } from '@/lib/types';
import { Field } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@doctortracker.local');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const res = await api<{ data: { token: string; user: User } }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem(TOKEN_KEY, res.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
      router.replace('/dashboard');
    } catch (err) { setError(err instanceof Error ? err.message : 'Login failed'); } finally { setBusy(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-sky-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white shadow-sm">✚</div>
          <h1 className="text-3xl font-bold text-slate-900">Doctor Tracker</h1>
          <p className="mt-1 text-sm text-slate-500">Secure admin portal for doctors &amp; patients</p>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <Field label="Email"><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></Field>
          <Field label="Password"><input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></Field>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          <button className="btn-primary w-full !py-2.5" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
            Demo login is pre-filled: <b>admin@doctortracker.local</b> / <b>Admin@123</b>
          </p>
        </form>
      </div>
    </main>
  );
}
