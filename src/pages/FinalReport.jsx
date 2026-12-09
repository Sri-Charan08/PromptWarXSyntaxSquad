import React from 'react';
import { Printer, Download, ShieldCheck, AlertTriangle, XCircle } from 'lucide-react';
import { formatINR } from '../utils/currencyUtils.js';
import { formatDisplayDate, formatDuration, formatTime12h } from '../utils/dateUtils.js';

export default function FinalReport({ plan }) {
  if (!plan) return null;
  const {
    input,
    assumptions = [],
    schedule = [],
    budget,
    checklist = [],
    validation,
    correctionHistory = [],
    finalApprovalStatus,
  } = plan;

  const completedTasks = checklist.filter((c) => c.completed).length;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${input.eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-triplan-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Export Actions */}
      <div className="no-print glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-white">Consolidated Final Event Report</h2>
          <p className="text-xs text-slate-400">
            Print-ready executive summary reflecting the latest validated schedule, budget, checklist, and agent audit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadJSON}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/40"
          >
            <Download className="h-4 w-4 text-cyan-400" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Surface */}
      <article className="glass-card print-surface space-y-7 rounded-3xl p-6 sm:p-8">
        {/* Header */}
        <header className="border-b border-slate-800 pb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
                TriPlan AI — Event Planning Report
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                {input.eventName}
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                {input.eventType} • {formatDisplayDate(input.eventDate)} • {input.guests} Guests •{' '}
                <span className="capitalize">{input.venueSetting}</span> ({input.timeSlot})
              </p>
            </div>

            <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 px-4 py-2.5 text-right">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Agent Verification Status
              </p>
              <div className="mt-1 flex items-center justify-end gap-1.5 text-sm font-bold">
                {finalApprovalStatus === 'APPROVED' ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-300">APPROVED</span>
                  </>
                ) : finalApprovalStatus === 'APPROVED_WITH_WARNINGS' ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <span className="text-amber-300">APPROVED WITH WARNINGS</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" />
                    <span className="text-rose-300">UNRESOLVED CRITICAL ISSUES</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Planning Assumptions */}
        <section className="print-break-avoid space-y-2">
          <h2 className="text-base font-bold text-white">1. Planning Assumptions & Disclaimers</h2>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-300">
            {assumptions.map((a, idx) => (
              <li key={idx}>{a}</li>
            ))}
          </ul>
        </section>

        {/* Budget Summary */}
        <section className="print-break-avoid space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">2. Estimated Budget Split (INR)</h2>
            <p className="font-mono text-xs text-cyan-300">
              Total: {formatINR(budget.totalBudget)} | Allocated: {formatINR(budget.totalAllocated)} | Remaining:{' '}
              {formatINR(budget.remaining)}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Estimated Amount</th>
                  <th className="py-2 pr-4">Share</th>
                  <th className="py-2">Planning Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {budget.categories.map((cat) => (
                  <tr key={cat.key}>
                    <td className="py-2 pr-4 font-semibold text-white">{cat.category}</td>
                    <td className="py-2 pr-4 font-mono text-cyan-300">
                      {formatINR(cat.allocated)}
                    </td>
                    <td className="py-2 pr-4 font-mono">{cat.percentage}%</td>
                    <td className="py-2 text-slate-400">{cat.estimatedNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Schedule */}
        <section className="print-break-avoid space-y-3">
          <h2 className="text-base font-bold text-white">3. Event Schedule</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-4">Time Window</th>
                  <th className="py-2 pr-4">Duration</th>
                  <th className="py-2 pr-4">Stage &amp; Activity</th>
                  <th className="py-2">Responsible Task</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {schedule.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap py-2 pr-4 font-mono text-violet-300">
                      {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
                    </td>
                    <td className="whitespace-nowrap py-2 pr-4 font-mono">
                      {formatDuration(item.durationMinutes)}
                    </td>
                    <td className="py-2 pr-4">
                      <span className="font-semibold text-white">{item.activityName}</span>
                      <p className="text-slate-400">{item.description}</p>
                    </td>
                    <td className="py-2 text-cyan-300">{item.responsibleTask}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Checklist */}
        <section className="print-break-avoid space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">4. Preparation Checklist</h2>
            <span className="font-mono text-xs text-slate-400">
              {completedTasks} / {checklist.length} completed
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {checklist.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">
                    [{item.completed ? 'DONE' : 'TODO'}] {item.name}
                  </span>
                  <span className="font-mono text-[10px] text-cyan-300">{item.priority}</span>
                </div>
                <p className="mt-1 text-slate-400">
                  {item.category} • Due {formatDisplayDate(item.deadline)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Risk & Agent Collaboration Summary */}
        <section className="print-break-avoid space-y-2">
          <h2 className="text-base font-bold text-white">
            5. Multi-Agent Audit &amp; Risk Summary
          </h2>
          <p className="text-xs text-slate-300">
            Review cycles run: {correctionHistory.length}. Remaining issues:{' '}
            {validation.counts.total} (HIGH: {validation.counts.high}, MEDIUM:{' '}
            {validation.counts.medium}, LOW: {validation.counts.low}).
          </p>
          {validation.issues.length > 0 && (
            <ul className="space-y-1.5 pt-1 text-xs text-slate-300">
              {validation.issues.map((issue) => (
                <li key={issue.id}>
                  <strong className="text-amber-300">
                    [{issue.severity} • {issue.domain}]
                  </strong>{' '}
                  {issue.title}: {issue.description}
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </div>
  );
}
