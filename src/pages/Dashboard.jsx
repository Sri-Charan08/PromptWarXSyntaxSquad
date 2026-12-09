import React, { useState } from 'react';
import {
  Calendar,
  Users,
  Wallet,
  CheckSquare,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import StatCard from '../components/StatCard.jsx';
import AgentCard from '../components/AgentCard.jsx';
import EventForm from '../components/EventForm.jsx';
import AgentRoom from './AgentRoom.jsx';
import Schedule from './Schedule.jsx';
import Budget from './Budget.jsx';
import ChecklistPage from './ChecklistPage.jsx';
import RiskCenter from './RiskCenter.jsx';
import FinalReport from './FinalReport.jsx';
import { formatINR } from '../utils/currencyUtils.js';
import { formatDisplayDate, getDaysUntilEvent } from '../utils/dateUtils.js';

export default function Dashboard({
  plan,
  activeTab,
  onTabChange,
  onUpdateSchedule,
  onUpdateBudget,
  onUpdateChecklist,
  onAutoFix,
  onRegeneratePlan,
}) {
  const [showRegenerate, setShowRegenerate] = useState(false);

  if (!plan) return null;

  const { input, budget, checklist = [], schedule = [], validation, agentStates } = plan;
  const completedCount = checklist.filter((i) => i.completed).length;
  const checklistPct =
    checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;
  const daysUntil = getDaysUntilEvent(input.eventDate);

  // Overall readiness combines Devil's Advocate pass status (60%) + checklist progress (40%)
  const validationScore =
    validation.counts.high === 0
      ? validation.counts.medium === 0
        ? 60
        : 50
      : 25;
  const overallReadiness = Math.min(100, validationScore + Math.round(checklistPct * 0.4));

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Top Event Banner */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
              {input.eventType}
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-cyan-300">
              {input.venueSetting} • {input.timeSlot}
            </span>
            {daysUntil !== null && (
              <span className="font-mono text-xs text-slate-400">
                {daysUntil === 0 ? 'Today' : `In ${daysUntil} day${daysUntil === 1 ? '' : 's'}`}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            {input.eventName}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {formatDisplayDate(input.eventDate)} • {input.guests} Guests •{' '}
            {schedule.length} Timeline Blocks • {plan.cycleCount} Verification Cycle
            {plan.cycleCount === 1 ? '' : 's'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRegenerate((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
        >
          <RefreshCw className="h-4 w-4" />
          Modify Inputs &amp; Regenerate
        </button>
      </div>

      {showRegenerate && (
        <div className="rounded-3xl border border-violet-500/35 p-1">
          <EventForm
            initialValues={{
              ...input,
              budget: String(input.budget),
              guests: String(input.guests),
            }}
            onGenerate={(normalized) => {
              setShowRegenerate(false);
              onRegeneratePlan(normalized, plan.id);
            }}
          />
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Guest Capacity"
          value={input.guests.toLocaleString('en-IN')}
          subtitle={`${plan.scaleTier?.tier || 'Standard'} event tier`}
          accent="cyan"
        />
        <StatCard
          icon={Wallet}
          label="Budget Remaining"
          value={formatINR(budget.remaining)}
          subtitle={`of ${formatINR(budget.totalBudget)} total (${budget.utilizationPercent}% used)`}
          accent={budget.isOverBudget ? 'rose' : 'violet'}
        />
        <StatCard
          icon={CheckSquare}
          label="Checklist Progress"
          value={`${checklistPct}%`}
          subtitle={`${completedCount} of ${checklist.length} tasks done`}
          accent="emerald"
        />
        <StatCard
          icon={ShieldCheck}
          label="Overall Readiness"
          value={`${overallReadiness}%`}
          subtitle={
            validation.counts.high > 0
              ? `${validation.counts.high} critical issue(s) need fix`
              : `${validation.counts.total} advisory note(s)`
          }
          accent={validation.counts.high > 0 ? 'rose' : 'amber'}
        />
      </div>

      {/* Warning Callout if any HIGH or MEDIUM issues exist */}
      {validation.issues.length > 0 && (
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/5 p-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-sm font-semibold text-white">
                Devil&apos;s Advocate Highlighted {validation.issues.length} Item(s)
              </p>
              <p className="text-xs text-slate-300">
                {validation.issues[0].title}: {validation.issues[0].description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onTabChange('risk-center')}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/30"
          >
            Inspect Risk Center <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Three-Agent Collaboration Summary */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Agent Trio Status</h2>
          <button
            type="button"
            onClick={() => onTabChange('agent-room')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            View Live Execution Log <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <AgentCard agent={agentStates?.mastermind} />
          <AgentCard agent={agentStates?.workhorse} />
          <AgentCard agent={agentStates?.devilsAdvocate} />
        </div>
      </section>

      {/* Quick Previews: Next Schedule Blocks & Budget Top Categories */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Calendar className="h-4 w-4 text-violet-400" />
              Schedule Snapshot
            </h3>
            <button
              type="button"
              onClick={() => onTabChange('schedule')}
              className="text-xs font-semibold text-cyan-300 hover:underline"
            >
              Edit Timeline
            </button>
          </div>
          <div className="space-y-2">
            {schedule.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-white">{item.activityName}</span>
                <span className="shrink-0 font-mono text-cyan-300">
                  {item.startTime}–{item.endTime}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Wallet className="h-4 w-4 text-cyan-400" />
              Top Estimated Cost Centers
            </h3>
            <button
              type="button"
              onClick={() => onTabChange('budget')}
              className="text-xs font-semibold text-cyan-300 hover:underline"
            >
              Manage Budget
            </button>
          </div>
          <div className="space-y-2.5">
            {[...budget.categories]
              .sort((a, b) => b.allocated - a.allocated)
              .slice(0, 5)
              .map((cat) => (
                <div key={cat.key} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-200">{cat.category}</span>
                    <span className="font-mono text-cyan-300">
                      {formatINR(cat.allocated)} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{ width: `${Math.min(100, cat.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        issueCount={validation?.counts?.total || 0}
      />

      <main className="min-w-0 flex-1">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'agent-room' && <AgentRoom plan={plan} />}
        {activeTab === 'schedule' && (
          <Schedule plan={plan} onUpdateSchedule={onUpdateSchedule} />
        )}
        {activeTab === 'budget' && (
          <Budget plan={plan} onUpdateBudget={onUpdateBudget} />
        )}
        {activeTab === 'checklist' && (
          <ChecklistPage plan={plan} onUpdateChecklist={onUpdateChecklist} />
        )}
        {activeTab === 'risk-center' && (
          <RiskCenter plan={plan} onAutoFix={onAutoFix} />
        )}
        {activeTab === 'final-report' && <FinalReport plan={plan} />}
      </main>
    </div>
  );
}
