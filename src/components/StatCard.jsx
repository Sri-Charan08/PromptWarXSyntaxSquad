import React from 'react';

const ACCENT_MAP = {
  violet: 'border-violet-500/25 from-violet-500/15 to-transparent text-violet-300',
  cyan: 'border-cyan-500/25 from-cyan-500/15 to-transparent text-cyan-300',
  emerald: 'border-emerald-500/25 from-emerald-500/15 to-transparent text-emerald-300',
  amber: 'border-amber-500/25 from-amber-500/15 to-transparent text-amber-300',
  rose: 'border-rose-500/25 from-rose-500/15 to-transparent text-rose-300',
};

export default function StatCard({ icon: Icon, label, value, subtitle, accent = 'violet' }) {
  const accentClasses = ACCENT_MAP[accent] || ACCENT_MAP.violet;

  return (
    <div className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1.5 text-xl font-bold text-white sm:text-2xl">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentClasses}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
