import React from 'react';
import AgentCard from '../components/AgentCard.jsx';
import AgentActivity from '../components/AgentActivity.jsx';

export default function AgentRoom({ plan }) {
  if (!plan) return null;
  const { agentStates, executionLog, strategySummary, tasks = [] } = plan;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-5">
        <h2 className="text-lg font-bold text-white">Multi-Agent Collaboration Room</h2>
        <p className="mt-1 text-sm text-slate-300">{strategySummary}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <AgentCard agent={agentStates?.mastermind} />
        <AgentCard agent={agentStates?.workhorse} />
        <AgentCard agent={agentStates?.devilsAdvocate} />
      </div>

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

      <AgentActivity logs={executionLog} />
    </div>
  );
}
