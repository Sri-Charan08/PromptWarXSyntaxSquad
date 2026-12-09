import React from 'react';
import {
  Sparkles,
  PlusCircle,
  FolderOpen,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  Home,
} from 'lucide-react';

export default function Navbar({
  currentView,
  onNavigateHome,
  activePlan,
  savedPlans,
  onSelectSavedPlan,
  onNewPlan,
}) {
  const status = activePlan?.finalApprovalStatus;

  const renderStatusPill = () => {
    if (!activePlan) return null;
    if (status === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Plan Approved
        </span>
      );
    }
    if (status === 'APPROVED_WITH_WARNINGS') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5" />
          Approved w/ Advisories
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
        <XCircle className="h-3.5 w-3.5" />
        Action Required
      </span>
    );
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-800/80 bg-[#060918]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/25">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                TriPlan <span className="text-cyan-400">AI</span>
              </span>
              <span className="hidden rounded-md border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300 sm:inline-block">
                3-Agent Engine
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Three AI Agents. One Perfectly Planned Event.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {renderStatusPill()}

          {savedPlans.length > 0 && (
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-700/70 bg-slate-900/70 px-2.5 py-1.5 md:flex">
              <FolderOpen className="h-3.5 w-3.5 text-cyan-400" />
              <select
                aria-label="Load saved event plan"
                value={activePlan?.id || ''}
                onChange={(e) => onSelectSavedPlan(e.target.value)}
                className="max-w-[180px] bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
              >
                {savedPlans.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                    {p.input.eventName} ({p.input.guests}g)
                  </option>
                ))}
              </select>
            </div>
          )}

          {currentView === 'dashboard' ? (
            <button
              type="button"
              onClick={onNewPlan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/20 transition hover:brightness-110 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>New Plan</span>
            </button>
          ) : (
            activePlan && (
              <button
                type="button"
                onClick={() => onSelectSavedPlan(activePlan.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 sm:text-sm"
              >
                <Home className="h-4 w-4" />
                <span>Open Dashboard</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
