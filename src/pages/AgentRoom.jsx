import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, ArrowRight } from 'lucide-react';
import AgentCard from '../components/AgentCard.jsx';
import AgentActivity from '../components/AgentActivity.jsx';

export default function AgentRoom({ plan }) {
  const [visibleLogCount, setVisibleLogCount] = useState(null);
  const [isReplaying, setIsReplaying] = useState(false);

  const logs = plan?.executionLog || [];

  useEffect(() => {
    setVisibleLogCount(null);
    setIsReplaying(false);
  }, [plan?.id, logs.length]);

  useEffect(() => {
    if (!isReplaying) return undefined;
    if (visibleLogCount === null || visibleLogCount >= logs.length) {
      setIsReplaying(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setVisibleLogCount((c) => (c === null ? logs.length : c + 1));
    }, 260);
    return () => clearTimeout(timer);
  }, [isReplaying, visibleLogCount, logs.length]);

  if (!plan) return null;
  const { agentStates, strategySummary, tasks = [] } = plan;

  const displayedLogs =
    visibleLogCount === null ? logs : logs.slice(0, visibleLogCount);

  const startReplay = () => {
    if (logs.length === 0) return;
    setVisibleLogCount(1);
    setIsReplaying(true);
  };

  const resetReplay = () => {
    setIsReplaying(false);
    setVisibleLogCount(null);
  };

  return (
    <div className="space-y-6">
      <div className="glass-card command-border flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            <span>Mastermind</span>
            <ArrowRight className="h-3 w-3" />
            <span>Workhorse</span>
            <ArrowRight className="h-3 w-3" />
            <span>Devil&apos;s Advocate</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">Multi-Agent Collaboration Room</h2>
          <p className="mt-1 text-sm text-slate-300">{strategySummary}</p>
        </div>

        <div className="flex items-center gap-2">
          {isReplaying ? (
            <button
              type="button"
              onClick={resetReplay}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Show All ({logs.length})
            </button>
          ) : (
            <button
              type="button"
              onClick={startReplay}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110"
            >
              <Play className="h-3.5 w-3.5" />
              Replay Execution Sequence
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <AgentCard agent={agentStates?.mastermind} />
        <AgentCard agent={agentStates?.workhorse} />
        <AgentCard agent={agentStates?.devilsAdvocate} />
      </div>

      <AgentActivity logs={displayedLogs} />

      {/* Mastermind Task Decomposition Table */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-base font-bold text-white">
          Mastermind Strategic Task Blueprint ({tasks.length} tasks)
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Structured workstreams dispatched from Mastermind to Workhorse with explicit dependencies.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5 pr-4 font-semibold">Task</th>
                <th className="pb-2.5 pr-4 font-semibold">Category</th>
                <th className="pb-2.5 pr-4 font-semibold">Priority</th>
                <th className="pb-2.5 pr-4 font-semibold">Dependencies</th>
                <th className="pb-2.5 font-semibold">Lead Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 pr-4">
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-slate-400">{t.rationale}</p>
                  </td>
                  <td className="py-2.5 pr-4 text-cyan-300">{t.category}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        t.priority === 'HIGH'
                          ? 'bg-rose-500/15 text-rose-300'
                          : t.priority === 'MEDIUM'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-400">
                    {t.dependencies?.length ? t.dependencies.join(', ') : 'None'}
                  </td>
                  <td className="py-2.5 font-mono text-slate-300">
                    T-{t.recommendedLeadDays}d
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
