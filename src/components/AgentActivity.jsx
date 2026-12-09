import React from 'react';
import { Terminal } from 'lucide-react';

const AGENT_TAG_STYLES = {
  MASTERMIND: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  WORKHORSE: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  "DEVIL'S ADVOCATE": 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  ORCHESTRATOR: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

export default function AgentActivity({ logs = [] }) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <h3 className="text-base font-bold text-white">Live Multi-Agent Execution Log</h3>
        </div>
        <span className="font-mono text-xs text-slate-400">{logs.length} events recorded</span>
      </div>

      <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
        {logs.map((entry) => {
          const tagCls =
            AGENT_TAG_STYLES[entry.agent] ||
            'border-slate-600 bg-slate-800 text-slate-300';
          const timeStr = entry.timestamp
            ? new Date(entry.timestamp).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })
            : '--:--:--';

          return (
            <div
              key={entry.id}
              className="flex flex-col gap-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${tagCls}`}
                >
                  [{entry.agent}]
                </span>
                {entry.cycle > 0 && (
                  <span className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Cycle {entry.cycle}
                  </span>
                )}
                <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {entry.message}
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-slate-500">
                {timeStr}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
