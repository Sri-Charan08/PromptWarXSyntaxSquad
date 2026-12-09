import React from 'react';
import {
  BrainCircuit,
  Cog,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Loader2,
} from 'lucide-react';

const AGENT_THEME = {
  Mastermind: {
    icon: BrainCircuit,
    ring: 'border-violet-500/35',
    badgeBg: 'bg-violet-500/15 text-violet-300',
    iconBg: 'from-violet-600/30 to-violet-500/10 text-violet-300 border-violet-500/30',
  },
  Workhorse: {
    icon: Cog,
    ring: 'border-cyan-500/35',
    badgeBg: 'bg-cyan-500/15 text-cyan-300',
    iconBg: 'from-cyan-600/30 to-cyan-500/10 text-cyan-300 border-cyan-500/30',
  },
  "Devil's Advocate": {
    icon: ShieldAlert,
    ring: 'border-amber-500/35',
    badgeBg: 'bg-amber-500/15 text-amber-300',
    iconBg: 'from-amber-600/30 to-rose-500/10 text-amber-300 border-amber-500/30',
  },
};

const STATUS_STYLE = {
  Waiting: { cls: 'bg-slate-800 text-slate-300 border-slate-700', icon: Clock },
  Processing: { cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30', icon: Loader2 },
  Reviewing: { cls: 'bg-violet-500/15 text-violet-300 border-violet-500/30', icon: Loader2 },
  'Correction required': {
    cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    icon: AlertTriangle,
  },
  Completed: { cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35', icon: CheckCircle2 },
  Approved: { cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35', icon: CheckCircle2 },
};

export default function AgentCard({ agent }) {
  if (!agent) return null;
  const theme = AGENT_THEME[agent.name] || AGENT_THEME.Mastermind;
  const Icon = theme.icon;
  const statusInfo = STATUS_STYLE[agent.status] || STATUS_STYLE.Waiting;
  const StatusIcon = statusInfo.icon;

  return (
    <div className={`glass-card glass-card-hover flex flex-col justify-between rounded-2xl border p-5 ${theme.ring}`}>
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${theme.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{agent.name}</h3>
              <p className="text-xs text-slate-400">{agent.role}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusInfo.cls}`}
          >
            <StatusIcon className="h-3 w-3" />
            {agent.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/50 p-3 text-center">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Assigned</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-white">
              {agent.assignedTasks ?? 0}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Completed</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-cyan-300">
              {agent.completedTasks ?? 0}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Decisions
          </p>
          <ul className="mt-2 space-y-1.5">
            {(agent.decisions || []).slice(0, 4).map((decision, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span>{decision}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
