'use client';
import { memo } from 'react';

export const ConditionBadge = memo(function ConditionBadge({ value }: { value: string }) {
  const styles: Record<string, string> = {
    Stable: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Improving: 'bg-sky-50 text-sky-700 ring-sky-200',
    Critical: 'bg-rose-50 text-rose-700 ring-rose-200',
    Recovered: 'bg-teal-50 text-teal-700 ring-teal-200',
    'Under Observation': 'bg-amber-50 text-amber-700 ring-amber-200',
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${styles[value] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>{value}</span>;
});

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PaginationBar({ page, totalPages, total, onPage }: { page: number; totalPages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-slate-600">
      <span>{total} record{total === 1 ? '' : 's'} · Page {page} of {totalPages}</span>
      <div className="flex gap-2">
        <button className="btn-ghost !py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Prev</button>
        <button className="btn-ghost !py-1.5" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next →</button>
      </div>
    </div>
  );
}

export function StateBox({ kind, message }: { kind: 'loading' | 'empty' | 'error'; message: string }) {
  return (
    <div className={`card px-4 py-10 text-center text-sm ${kind === 'error' ? 'text-rose-600' : 'text-slate-500'}`}>
      {kind === 'loading' ? 'Loading…' : message}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
