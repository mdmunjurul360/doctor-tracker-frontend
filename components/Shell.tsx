'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken, TOKEN_KEY, USER_KEY } from '@/lib/api';
import type { User } from '@/lib/types';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '▦' },
  { href: '/doctors', label: 'Doctors', icon: '✚' },
  { href: '/patients', label: 'Patients', icon: '♥' },
];

export default function Shell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) { router.replace('/login'); return; }
    try { setUser(JSON.parse(localStorage.getItem(USER_KEY) || 'null')); } catch { /* ignore */ }
    setReady(true);
  }, [router]);

  function logout() {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
    router.replace('/login');
  }
  if (!ready) return <main className="flex min-h-screen items-center justify-center text-slate-500">Loading…</main>;

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-slate-900 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-xl font-bold">✚</span>
            <span><span className="block font-bold leading-tight">Doctor Tracker</span><span className="block text-xs text-slate-400">Admin Portal</span></span>
          </Link>
          <button onClick={logout} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs lg:hidden">Logout</button>
        </div>
        <nav className="flex gap-2 px-4 pb-4 lg:flex-col lg:px-3">
          {NAV.map(item => {
            const active = pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition lg:justify-start ${active ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                <span aria-hidden>{item.icon}</span>{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden border-t border-slate-800 p-4 lg:block">
          <p className="truncate text-sm font-medium">{user?.name || 'Admin'}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <button onClick={logout} className="mt-3 w-full rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">Logout</button>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </header>
        {children}
      </main>
    </div>
  );
}
