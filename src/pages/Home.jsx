import React from 'react';
import {
  BrainCircuit,
  Cog,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
  Trash2,
  Sparkles,
} from 'lucide-react';
import EventForm from '../components/EventForm.jsx';
import { formatINR } from '../utils/currencyUtils.js';
import { formatDisplayDate } from '../utils/dateUtils.js';

export default function Home({
  onGeneratePlan,
  savedPlans = [],
  onOpenPlan,
  onDeletePlan,
  initialFormValues,
}) {
  const scrollToForm = () => {
    const el = document.getElementById('event-builder-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:py-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#0f172a]/90 via-[#0a0f24]/95 to-[#060918] p-7 sm:p-12">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            The Agent Trio — Hackathon Edition
          </span>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Three AI Agents.{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              One Perfectly Planned Event.
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            TriPlan AI replaces fragile single-pass event drafts with an autonomous
            three-agent pipeline: <strong>Mastermind</strong> decomposes strategy,{' '}
            <strong>Workhorse</strong> builds your schedule, INR budget split &amp; checklist, and{' '}
            <strong>Devil&apos;s Advocate</strong> audits every detail and forces fixes before you
            approve.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
            >
              <span>Start Planning Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>100% deterministic local engine — zero paid APIs required</span>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Agent Architecture Showcase */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Meet the Three Independent Agents
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Separate modules exchanging a shared structured event object through up to 3 verification cycles.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="glass-card glass-card-hover rounded-2xl border-violet-500/25 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">1. Mastermind</h3>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Strategic Planner
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Analyzes event type, guest scale, venue setting, and lead time to decompose workstreams with priorities and task dependencies.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-2xl border-cyan-500/25 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-300">
              <Cog className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">2. Workhorse</h3>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Execution Specialist
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Executes Mastermind&apos;s blueprint into a non-overlapping timeline, mathematical 8-category INR budget split, and deadlined checklist.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-2xl border-amber-500/25 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">3. Devil&apos;s Advocate</h3>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Quality Controller &amp; Risk Analyst
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Audits budget caps, overlapping timings, missing safety tasks, and per-guest realism — returning defects to Workhorse until verified.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="glass-card rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white sm:text-2xl">How the Collaboration Loop Works</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Context Analysis',
              desc: 'Mastermind adapts task structure to your event type, guest tier, and preferences.',
            },
            {
              step: '02',
              title: 'Plan Synthesis',
              desc: 'Workhorse generates chronological schedule blocks, INR estimates, and task deadlines.',
            },
            {
              step: '03',
              title: 'Adversarial Audit',
              desc: "Devil's Advocate checks 4 domains and assigns LOW / MEDIUM / HIGH severity directives.",
            },
            {
              step: '04',
              title: 'Auto-Fix & Approval',
              desc: 'Workhorse resolves defects and Devil’s Advocate revalidates before issuing final approval.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-800 bg-slate-950/55 p-4">
              <span className="font-mono text-xs font-bold text-cyan-400">STEP {item.step}</span>
              <h3 className="mt-1.5 text-sm font-bold text-white">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Plans Quick Restore */}
      {savedPlans.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Saved Event Plans (LocalStorage)</h2>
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
                    <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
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
                    Open Dashboard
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

      {/* Event Creation Form */}
      <section id="event-builder-section">
        <EventForm initialValues={initialFormValues} onGenerate={onGeneratePlan} />
      </section>
    </main>
  );
}
