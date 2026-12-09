import React, { useState } from 'react';
import {
  BrainCircuit,
  Cog,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
  Trash2,
  Sparkles,
  RefreshCw,
  ArrowLeftRight,
  Zap,
} from 'lucide-react';
import EventForm from '../components/EventForm.jsx';
import { formatINR } from '../utils/currencyUtils.js';
import { formatDisplayDate } from '../utils/dateUtils.js';

const AGENT_INSPECTOR = {
  mastermind: {
    id: 'mastermind',
    name: 'Mastermind',
    badge: 'AGENT 01 • STRATEGIC PLANNER',
    color: 'violet',
    icon: BrainCircuit,
    summary:
      'Analyzes event type, guest scale tier, venue setting, and lead time to decompose the event into prioritized, dependency-linked workstreams.',
    inputs: ['Event Type & Date', 'Guest Count & Scale Tier', 'Venue & Time Preferences'],
    outputs: ['Prioritized Task Blueprint', 'Dependency Graph', 'Planning Assumptions'],
    exampleLog: '[MASTERMIND] Decomposed College Festival (500 guests, outdoor) into 13 tasks.',
  },
  workhorse: {
    id: 'workhorse',
    name: 'Workhorse',
    badge: 'AGENT 02 • EXECUTION SPECIALIST',
    color: 'cyan',
    icon: Cog,
    summary:
      'Executes Mastermind’s blueprint into a non-overlapping schedule, an exact 8-category INR budget split, and a deadlined operational checklist.',
    inputs: ['Mastermind Task Blueprint', 'Budget Ceiling (INR)', 'Correction Directives'],
    outputs: ['Chronological Timeline', '8-Category INR Allocation', 'Actionable Checklist'],
    exampleLog: '[WORKHORSE] Budget split across 8 categories; 9 timeline blocks scheduled.',
  },
  devilsAdvocate: {
    id: 'devilsAdvocate',
    name: "Devil's Advocate",
    badge: 'AGENT 03 • QUALITY & RISK ANALYST',
    color: 'amber',
    icon: ShieldAlert,
    summary:
      'Adversarially audits every output for overspending, overlapping timings, missing safety tasks, and unrealistic per-guest ratios—forcing fixes up to 3 cycles.',
    inputs: ['Workhorse Schedule & Budget', 'Checklist Coverage', 'Per-Guest Benchmarks'],
    outputs: ['Severity Risk Report', 'Workhorse Fix Directives', 'Verified Approval Gate'],
    exampleLog: "[DEVIL'S ADVOCATE] Cycle 1 caught overspend -> Workhorse rebalanced -> Approved.",
  },
};

export default function Home({
  onGeneratePlan,
  savedPlans = [],
  onOpenPlan,
  onDeletePlan,
  initialFormValues,
}) {
  const [selectedAgent, setSelectedAgent] = useState('devilsAdvocate');
  const activeAgent = AGENT_INSPECTOR[selectedAgent];
  const ActiveIcon = activeAgent.icon;

  const scrollToForm = () => {
    const el = document.getElementById('event-builder-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:py-12">
      {/* Split Hero Command Center */}
      <section className="command-border relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d152e]/95 via-[#080d20]/95 to-[#050816] p-6 sm:p-10 lg:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              The Agent Trio • Verified Event Intelligence
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.1] text-white sm:text-5xl">
              Three AI Agents.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
                One Audited, Ready-to-Run Event Plan.
              </span>
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Single-pass planners miss budget overflows, timing clashes, and forgotten safety logistics.
              TriPlan AI pairs <strong>Mastermind</strong> and <strong>Workhorse</strong> with an adversarial{' '}
              <strong>Devil&apos;s Advocate</strong> that tests and corrects your plan before you see it.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
              >
                <span>Launch Event Studio</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs text-slate-300">
                <Zap className="h-3.5 w-3.5 text-emerald-400" />
                <span>Local Engine • Zero API Keys</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-5 text-center sm:text-left">
              <div>
                <p className="font-mono text-lg font-bold text-white">8</p>
                <p className="text-[11px] text-slate-400">Event Context Profiles</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-cyan-300">3x</p>
                <p className="text-[11px] text-slate-400">Max Auto-Fix Cycles</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-amber-300">4</p>
                <p className="text-[11px] text-slate-400">Audit Validation Gates</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Agent Relay Console */}
          <div className="lg:col-span-6">
            <div className="glass-card rounded-2xl border border-slate-700/60 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  Interactive Agent Pipeline Inspector
                </span>
                <span className="text-[11px] text-slate-400">Click an agent to inspect</span>
              </div>

              {/* Clickable 3-Node Pipeline */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { key: 'mastermind', label: 'Mastermind', sub: 'Plan', icon: BrainCircuit, ring: 'border-violet-500/60 bg-violet-500/15 text-violet-200' },
                  { key: 'workhorse', label: 'Workhorse', sub: 'Execute', icon: Cog, ring: 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200' },
                  { key: 'devilsAdvocate', label: "Devil's Adv.", sub: 'Audit', icon: ShieldAlert, ring: 'border-amber-500/60 bg-amber-500/15 text-amber-200' },
                ].map((node) => {
                  const NodeIcon = node.icon;
                  const isSel = selectedAgent === node.key;
                  return (
                    <button
                      key={node.key}
                      type="button"
                      onClick={() => setSelectedAgent(node.key)}
                      className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                        isSel
                          ? `${node.ring} shadow-lg`
                          : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <NodeIcon className="h-5 w-5" />
                      <span className="mt-1.5 text-xs font-bold">{node.label}</span>
                      <span className="font-mono text-[10px] opacity-80">{node.sub}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback Loop Indicator */}
              <div className="my-3 flex items-center justify-center gap-2 rounded-lg border border-slate-800/80 bg-slate-950/50 py-1.5 font-mono text-[11px] text-slate-400">
                <span>Mastermind</span>
                <ArrowRight className="h-3 w-3 text-violet-400" />
                <span>Workhorse</span>
                <ArrowLeftRight className="h-3 w-3 text-amber-400" />
                <span>Devil&apos;s Advocate (Up to 3 cycles)</span>
              </div>

              {/* Inspected Agent Detail Box */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="flex items-center gap-2.5">
                  <ActiveIcon
                    className={`h-5 w-5 ${
                      activeAgent.color === 'violet'
                        ? 'text-violet-400'
                        : activeAgent.color === 'cyan'
                          ? 'text-cyan-400'
                          : 'text-amber-400'
                    }`}
                  />
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                      {activeAgent.badge}
                    </p>
                    <h3 className="text-base font-bold text-white">{activeAgent.name}</h3>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {activeAgent.summary}
                </p>

                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-2.5">
                    <p className="font-mono text-[10px] font-semibold uppercase text-slate-400">
                      Consumes
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                      {activeAgent.inputs.map((inp) => (
                        <li key={inp}>• {inp}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-2.5">
                    <p className="font-mono text-[10px] font-semibold uppercase text-cyan-400">
                      Produces
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                      {activeAgent.outputs.map((out) => (
                        <li key={out}>• {out}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-slate-800 bg-[#050816] px-3 py-2 font-mono text-[11px] text-emerald-300">
                  {activeAgent.exampleLog}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Value Pillar Strip */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: RefreshCw,
            title: 'Self-Correcting Loop',
            desc: "Devil's Advocate flags budget overflows, timing overlaps, and missing safety tasks—sending them back to Workhorse automatically.",
            accent: 'text-amber-300',
          },
          {
            icon: CheckCircle2,
            title: 'Explainable Math & Rules',
            desc: 'Every INR category estimate, setup buffer, and risk severity score comes from transparent, reproducible domain rules.',
            accent: 'text-cyan-300',
          },
          {
            icon: FolderOpen,
            title: 'Live Edits + LocalStorage',
            desc: 'Tweak any schedule block, budget category, or checklist item in real time; your plan auto-revalidates and survives browser refresh.',
            accent: 'text-violet-300',
          },
        ].map((item) => {
          const ItemIcon = item.icon;
          return (
            <div key={item.title} className="glass-card glass-card-hover rounded-2xl p-5">
              <ItemIcon className={`h-5 w-5 ${item.accent}`} />
              <h2 className="mt-3 text-base font-bold text-white">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Saved Plans Quick Restore */}
      {savedPlans.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-cyan-400" />
              <h2 className="text-xl font-bold text-white">Saved Event Plans</h2>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Restored from browser LocalStorage
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedPlans.map((plan) => (
              <div
                key={plan.id}
                className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white">{plan.input.eventName}</h3>
                    <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
                      {plan.input.eventType}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {formatDisplayDate(plan.input.eventDate)} • {plan.input.guests} guests •{' '}
                    {formatINR(plan.input.budget)}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenPlan(plan.id)}
                    className="rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                  >
                    Open Workspace
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${plan.input.eventName}`}
                    onClick={() => onDeletePlan(plan.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Event Creation Studio */}
      <section id="event-builder-section">
        <EventForm initialValues={initialFormValues} onGenerate={onGeneratePlan} />
      </section>
    </main>
  );
}
