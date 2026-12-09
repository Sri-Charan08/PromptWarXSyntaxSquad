import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatINR } from '../utils/currencyUtils.js';

const CHART_COLORS = [
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#10b981', // emerald
  '#f59e0b', // amber
  '#3b82f6', // blue
  '#ef4444', // rose
  '#64748b', // slate
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{item.category}</p>
      <p className="mt-0.5 font-mono text-cyan-300">{formatINR(item.allocated)}</p>
      <p className="text-slate-400">{item.percentage}% of total budget</p>
    </div>
  );
}

export default function BudgetChart({ budget }) {
  if (!budget || !budget.categories) return null;

  const data = budget.categories.map((c) => ({
    ...c,
    shortName: c.category.split(' ')[0],
  }));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Donut Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-base font-bold text-white">Estimated Category Share</h3>
        <p className="text-xs text-slate-400">Proportional allocation across 8 cost centers</p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="allocated"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={95}
                paddingAngle={3}
              >
                {data.map((entry, idx) => (
                  <Cell key={entry.key} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
          {data.map((entry, idx) => (
            <div key={entry.key} className="flex items-center gap-2 text-slate-300">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              <span className="truncate">{entry.category}</span>
              <span className="ml-auto font-mono text-slate-400">{entry.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-base font-bold text-white">Estimated Spend by Category (INR)</h3>
        <p className="text-xs text-slate-400">Hover bars for exact estimated rupee allocations</p>
        <div className="mt-4 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis
                dataKey="shortName"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickFormatter={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="allocated" radius={[6, 6, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell key={entry.key} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
