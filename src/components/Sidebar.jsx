import React from 'react';
import {
  LayoutDashboard,
  Bot,
  CalendarClock,
  Wallet,
  CheckSquare,
  ShieldAlert,
  FileText,
} from 'lucide-react';

export const DASHBOARD_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'agent-room', label: 'Agent Room', icon: Bot },
  { id: 'schedule', label: 'Schedule', icon: CalendarClock },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'checklist', label: 'Checklist', icon: CheckSquare },
  { id: 'risk-center', label: 'Risk Center', icon: ShieldAlert },
  { id: 'final-report', label: 'Final Report', icon: FileText },
];

export default function Sidebar({ activeTab, onTabChange, issueCount = 0 }) {
  return (
    <aside className="no-print w-full shrink-0 lg:w-60">
      <nav
        aria-label="Dashboard sections"
        className="glass-card flex gap-1.5 overflow-x-auto rounded-2xl p-2 lg:sticky lg:top-20 lg:flex-col"
      >
        {DASHBOARD_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/90 to-cyan-600/80 text-white shadow-md shadow-violet-600/25'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-cyan-400'}`} />
                <span>{tab.label}</span>
              </span>
              {tab.id === 'risk-center' && issueCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {issueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
