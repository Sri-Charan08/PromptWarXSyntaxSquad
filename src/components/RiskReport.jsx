import React from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Wand2,
  History,
} from 'lucide-react';

const DOMAIN_BADGE = {
  PASSED: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  WARNING: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  FAILED: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
};

const SEVERITY_BADGE = {
  HIGH: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  MEDIUM: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  LOW: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
};

export default function RiskReport({ plan, onAutoFix }) {
  if (!plan || !plan.validation) return null;
  const { validation, correctionHistory = [], finalApprovalStatus, cycleCount, maxCycles } = plan;

  return (
    <div className="space-y-5">
      {/* Approval Banner */}
      <div
        className={`glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
          finalApprovalStatus === 'APPROVED'
            ? 'border-emerald-500/35'
            : finalApprovalStatus === 'APPROVED_WITH_WARNINGS'
              ? 'border-amber-500/35'
              : 'border-rose-500/45'
        }`}
      >
        <div className="flex items-start gap-3">
          {finalApprovalStatus === 'APPROVED' ? (
            <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-emerald-400" />
          ) : finalApprovalStatus === 'APPROVED_WITH_WARNINGS' ? (
            <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0 text-amber-400" />
          ) : (
            <XCircle className="mt-0.5 h-7 w-7 shrink-0 text-rose-400" />
          )}
          <div>
            <h3 className="text-base font-bold text-white sm:text-lg">
              Devil&apos;s Advocate Final Status:{' '}
              <span
                className={
                  finalApprovalStatus === 'APPROVED'
                    ? 'text-emerald-300'
                    : finalApprovalStatus === 'APPROVED_WITH_WARNINGS'
                      ? 'text-amber-300'
                      : 'text-rose-300'
                }
              >
                {finalApprovalStatus.replace(/_/g, ' ')}
              </span>
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Completed {cycleCount} of {maxCycles} max review cycles. Found{' '}
              {validation.counts.high} critical (HIGH), {validation.counts.medium} medium, and{' '}
              {validation.counts.low} low-severity item(s).
            </p>
          </div>
        </div>

        {validation.requiresCorrection && onAutoFix && (
          <button
            type="button"
            onClick={onAutoFix}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
          >
            <Wand2 className="h-4 w-4" />
            Dispatch to Workhorse for Auto-Fix
          </button>
        )}
      </div>

      {/* 4 Validation Domain Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {['Budget', 'Schedule', 'Checklist', 'Practicality'].map((domain) => {
          const status = validation.domainStatus[domain] || 'PASSED';
          const checks = validation.checks?.[domain] || [];
          return (
            <div key={domain} className="glass-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-white">{domain} Validation</h4>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    DOMAIN_BADGE[status] || DOMAIN_BADGE.PASSED
                  }`}
                >
                  {status}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {checks.map((chk, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    {chk.passed ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span>{chk.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Detected Risks & Advisories */}
      <div className="glass-card rounded-2xl p-5">
        <h4 className="text-base font-bold text-white">
          Detected Risks & Correction Directives ({validation.issues.length})
        </h4>
        {validation.issues.length === 0 ? (
          <p className="mt-3 text-sm text-emerald-300">
            Zero issues detected. All budget, schedule, checklist, and practicality validations passed.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {validation.issues.map((issue) => (
              <div
                key={issue.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                      SEVERITY_BADGE[issue.severity] || SEVERITY_BADGE.MEDIUM
                    }`}
                  >
                    {issue.severity}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-cyan-300">
                    {issue.domain}
                  </span>
                  <span className="text-sm font-semibold text-white">{issue.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {issue.description}
                </p>
                <p className="mt-2 text-xs text-violet-300">
                  <span className="font-semibold">Directive ({issue.responsibleTask}):</span>{' '}
                  {issue.correctionInstruction}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Correction Cycle History */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-cyan-400" />
          <h4 className="text-base font-bold text-white">
            Correction Cycle History ({correctionHistory.length} cycle
            {correctionHistory.length === 1 ? '' : 's'})
          </h4>
        </div>
        <div className="mt-3 space-y-3">
          {correctionHistory.map((entry, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-cyan-300">
                  Review Cycle #{entry.cycle}
                </span>
                <span className="text-slate-400">
                  Issues Found: <strong className="text-white">{entry.issuesFound}</strong> |
                  Result: <strong className="text-emerald-300">{entry.statusAfterReview}</strong>
                </span>
              </div>
              {entry.fixesApplied && entry.fixesApplied.length > 0 && (
                <ul className="mt-2 space-y-1 text-emerald-300/90">
                  {entry.fixesApplied.map((fix, fIdx) => (
                    <li key={fIdx}>• Workhorse Fix: {fix}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
