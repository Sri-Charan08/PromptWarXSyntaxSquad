import React from 'react';
import { Wallet, PiggyBank, Users, Percent } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import BudgetChart from '../components/BudgetChart.jsx';
import BudgetBreakdown from '../components/BudgetBreakdown.jsx';
import { formatINR } from '../utils/currencyUtils.js';

export default function Budget({ plan, onUpdateBudget }) {
  if (!plan || !plan.budget) return null;
  const { budget, input } = plan;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Total Budget"
          value={formatINR(budget.totalBudget)}
          subtitle="Maximum available funds"
          accent="violet"
        />
        <StatCard
          icon={Percent}
          label="Estimated Allocated"
          value={formatINR(budget.totalAllocated)}
          subtitle={`${budget.utilizationPercent}% of budget assigned`}
          accent={budget.isOverBudget ? 'rose' : 'cyan'}
        />
        <StatCard
          icon={PiggyBank}
          label="Remaining Balance"
          value={formatINR(budget.remaining)}
          subtitle={budget.remaining < 0 ? 'Over budget!' : 'Available unallocated'}
          accent={budget.remaining < 0 ? 'rose' : 'emerald'}
        />
        <StatCard
          icon={Users}
          label="Est. Cost / Guest"
          value={formatINR(budget.perGuestEstimate)}
          subtitle={`Across ${input.guests} guests (estimate)`}
          accent="amber"
        />
      </div>

      <BudgetChart budget={budget} />

      <BudgetBreakdown
        budget={budget}
        eventInput={input}
        onUpdateBudget={onUpdateBudget}
      />
    </div>
  );
}
