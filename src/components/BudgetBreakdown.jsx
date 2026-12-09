import React from 'react';
import {
  AlertTriangle,
  Flame,
  Info,
  RotateCcw,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import { formatINR } from '../utils/currencyUtils.js';
import {
  generateBudgetAllocation,
  recalculateBudgetMetrics,
  redistributeBudget,
} from '../services/budgetService.js';

const BAR_COLORS = [
  'bg-violet-500',
  'bg-cyan-400',
  'bg-pink-500',
  'bg-emerald-400',
  'bg-amber-400',
  'bg-blue-500',
  'bg-rose-500',
  'bg-slate-500',
];

export default function BudgetBreakdown({ budget, eventInput, onUpdateBudget }) {
  if (!budget || !budget.categories) return null;

  const handleCategoryChange = (key, rawValue) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (Number.isNaN(parsed)) return;
    const updatedCategories = budget.categories.map((cat) =>
      cat.key === key ? { ...cat, allocated: Math.round(parsed) } : cat
    );
    const recalculated = recalculateBudgetMetrics(
      updatedCategories,
      budget.totalBudget,
      eventInput
    );
    onUpdateBudget(recalculated, `Manual Budget Edit (${key})`);
  };

  const handleAutoBalance = () => {
    const balanced = redistributeBudget(budget, eventInput, { minEmergencyShare: 0.06 });
    onUpdateBudget(balanced, 'Smart Budget Guard Rebalance');
  };

  const handleReset = () => {
    const fresh = generateBudgetAllocation(eventInput);
    onUpdateBudget(fresh, 'Reset Budget to Workhorse Baseline');
  };

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white sm:text-lg">
            Category-Wise Budget Breakdown &amp; Interactive Sliders
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 text-cyan-400" />
            {budget.disclaimer}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(budget.isOverBudget || budget.hasNegativeCategory) && (
            <button
              type="button"
              onClick={handleAutoBalance}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 transition hover:bg-amber-500/30"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Smart Budget Guard Fix
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-500/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Estimate
          </button>
        </div>
      </div>

      {/* Stacked Budget Ratio Bar */}
      <div className="mb-4 space-y-1.5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-800">
          {budget.categories.map((cat, idx) => (
            <div
              key={cat.key}
              title={`${cat.category}: ${formatINR(cat.allocated)} (${cat.percentage}%)`}
              className={`h-full border-r border-[#050816] last:border-r-0 ${BAR_COLORS[idx % BAR_COLORS.length]}`}
              style={{ width: `${Math.max(0, cat.percentage)}%` }}
            />
          ))}
        </div>
      </div>

      {budget.isOverBudget && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-semibold text-rose-300">
              Overspending Detected ({formatINR(Math.abs(budget.remaining))} over total budget)
            </p>
            <p className="mt-0.5">
              Total allocated ({formatINR(budget.totalAllocated)}) exceeds available budget (
              {formatINR(budget.totalBudget)}). Use Smart Budget Guard or adjust sliders below.
            </p>
          </div>
        </div>
      )}

      {!budget.isOverBudget && !budget.hasNegativeCategory && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Within budget: <strong>{formatINR(budget.totalAllocated)}</strong> allocated,{' '}
            <strong>{formatINR(budget.remaining)}</strong> remaining ({budget.utilizationPercent}% utilized).
          </span>
        </div>
      )}

      <div className="space-y-3">
        {budget.categories.map((cat, idx) => {
          const sliderMax = Math.max(budget.totalBudget, cat.allocated);
          const stepSize = Math.max(100, Math.round(budget.totalBudget / 100));

          return (
            <div
              key={cat.key}
              className={`rounded-xl border p-3.5 transition ${
                cat.isNegative
                  ? 'border-rose-500/50 bg-rose-950/20'
                  : cat.isExpensive
                    ? 'border-violet-500/35 bg-slate-950/60'
                    : 'border-slate-800/80 bg-slate-950/45'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                    />
                    <span className="text-sm font-semibold text-white">{cat.category}</span>
                    {cat.essential && (
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                        Essential
                      </span>
                    )}
                    {cat.isExpensive && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        <Flame className="h-2.5 w-2.5" />
                        High Share ({cat.percentage}%)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{cat.estimatedNote}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-36">
                    <label htmlFor={`budget-${cat.key}`} className="sr-only">
                      {cat.category} amount
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-2 text-xs text-slate-400">
                        ₹
                      </span>
                      <input
                        id={`budget-${cat.key}`}
                        type="number"
                        min="0"
                        step="100"
                        value={cat.allocated}
                        onChange={(e) => handleCategoryChange(cat.key, e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-7 pr-2.5 text-right font-mono text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <span className="w-12 text-right font-mono text-xs font-semibold text-cyan-300">
                    {cat.percentage}%
                  </span>
                </div>
              </div>

              {/* Tactile Slider + Percentage Bar */}
              <div className="mt-2.5 flex items-center gap-3">
                <input
                  type="range"
                  aria-label={`${cat.category} slider`}
                  min="0"
                  max={sliderMax}
                  step={stepSize}
                  value={Math.max(0, cat.allocated)}
                  onChange={(e) => handleCategoryChange(cat.key, e.target.value)}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
