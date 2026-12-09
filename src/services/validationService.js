import { getDaysUntilEvent } from '../utils/dateUtils.js';
import { getEventProfile } from './eventService.js';
import { detectScheduleConflicts } from './scheduleService.js';

export const ESSENTIAL_CHECKLIST_CATEGORIES = [
  'Venue',
  'Catering',
  'Equipment',
  'Emergency',
  'Guest Management',
];

/**
 * Comprehensive deterministic validation engine across Budget, Schedule, Checklist, and Practicality.
 * Used both by Devil's Advocate during agent cycles and during live manual edits.
 */
export function runPlanValidation(eventData) {
  const { input, budget, schedule, checklist, tasks = [] } = eventData;
  const issues = [];

  // =========================================================
  // A. BUDGET VALIDATION
  // =========================================================
  const budgetChecks = [];
  if (!budget || !Array.isArray(budget.categories) || budget.categories.length === 0) {
    issues.push({
      id: 'val-budget-missing',
      domain: 'Budget',
      severity: 'HIGH',
      title: 'Budget breakdown missing',
      description: 'No category budget allocation has been generated.',
      responsibleTask: 'Budget Allocation Engine',
      correctionInstruction: 'Generate a complete 8-category budget split within total available funds.',
    });
  } else {
    if (budget.hasNegativeCategory) {
      issues.push({
        id: 'val-budget-negative',
        domain: 'Budget',
        severity: 'HIGH',
        title: 'Negative budget allocation detected',
        description: 'One or more budget categories contain a negative rupee value.',
        responsibleTask: 'Budget Allocation Engine',
        correctionInstruction: 'Reset negative category amounts to ₹0 or positive values and rebalance.',
      });
    }

    if (budget.isOverBudget || budget.totalAllocated > budget.totalBudget) {
      const excess = budget.totalAllocated - budget.totalBudget;
      issues.push({
        id: 'val-budget-overspend',
        domain: 'Budget',
        severity: 'HIGH',
        title: 'Budget exceeds available funds',
        description: `Total allocated (₹${budget.totalAllocated.toLocaleString('en-IN')}) exceeds available budget (₹${budget.totalBudget.toLocaleString('en-IN')}) by ₹${excess.toLocaleString('en-IN')}.`,
        responsibleTask: 'Budget Allocation Engine',
        correctionInstruction: `Reduce discretionary categories first and rebalance allocations by ₹${excess.toLocaleString('en-IN')} so total stays <= ₹${budget.totalBudget.toLocaleString('en-IN')}.`,
      });
    }

    const emergencyCat = budget.categories.find((c) => c.key === 'emergency');
    if (!emergencyCat || (budget.totalBudget >= 1000 && emergencyCat.percentage < 5)) {
      issues.push({
        id: 'val-budget-reserve',
        domain: 'Budget',
        severity: 'MEDIUM',
        title: 'Insufficient contingency reserve',
        description: `Emergency reserve is ${emergencyCat ? emergencyCat.percentage : 0}%; at least 5-6% is recommended for unexpected costs.`,
        responsibleTask: 'Emergency Arrangements',
        correctionInstruction: 'Increase Emergency Reserve to at least 6% by trimming Miscellaneous or Decorations.',
      });
    }

    const foodCat = budget.categories.find((c) => c.key === 'food');
    if (foodCat && input.guests >= 20 && foodCat.allocated <= 0) {
      issues.push({
        id: 'val-budget-food-zero',
        domain: 'Budget',
        severity: 'HIGH',
        title: 'Zero food & refreshments allocation',
        description: `No budget allocated for Food & Refreshments for ${input.guests} guests.`,
        responsibleTask: 'Catering Arrangements',
        correctionInstruction: 'Restore Food & Refreshments budget to support guest catering.',
      });
    }

    budgetChecks.push({
      label: 'Total allocation within budget',
      passed: !budget.isOverBudget && budget.totalAllocated <= budget.totalBudget,
    });
    budgetChecks.push({
      label: 'No negative category values',
      passed: !budget.hasNegativeCategory,
    });
    budgetChecks.push({
      label: 'Emergency reserve >= 5%',
      passed: Boolean(emergencyCat && (budget.totalBudget < 1000 || emergencyCat.percentage >= 5)),
    });
  }

  // =========================================================
  // B. SCHEDULE VALIDATION
  // =========================================================
  const conflicts = detectScheduleConflicts(schedule, input);
  for (const conflict of conflicts) {
    issues.push({
      id: `val-${conflict.id}`,
      domain: 'Schedule',
      severity: conflict.severity,
      title: conflict.type.replace(/_/g, ' '),
      description: conflict.message,
      responsibleTask: 'Event Schedule Builder',
      correctionInstruction:
        conflict.suggestedFix || 'Re-sequence and adjust activity timings to eliminate overlaps and gaps.',
    });
  }

  const scheduleChecks = [
    {
      label: 'Chronological & non-overlapping timeline',
      passed: !conflicts.some((c) => c.type === 'OVERLAP' || c.type === 'OUT_OF_ORDER' || c.type === 'INVALID_RANGE'),
    },
    {
      label: 'Adequate setup & testing before guest arrival',
      passed: !conflicts.some((c) => c.type === 'INSUFFICIENT_PREP'),
    },
    {
      label: 'Post-event cleanup scheduled',
      passed: !conflicts.some((c) => c.type === 'MISSING_CLEANUP'),
    },
  ];

  // =========================================================
  // C. CHECKLIST VALIDATION
  // =========================================================
  const list = Array.isArray(checklist) ? checklist : [];
  const missingCategories = [];

  for (const reqCat of ESSENTIAL_CHECKLIST_CATEGORIES) {
    const matched = list.some((item) => {
      const cat = (item.category || '').toLowerCase();
      if (reqCat === 'Catering') return cat.includes('catering') || cat.includes('food');
      return cat.includes(reqCat.toLowerCase());
    });
    if (!matched) {
      missingCategories.push(reqCat);
    }
  }

  if (missingCategories.length > 0) {
    issues.push({
      id: 'val-checklist-missing-essential',
      domain: 'Checklist',
      severity: 'HIGH',
      title: 'Missing essential checklist tasks',
      description: `Checklist is missing required operational coverage for: ${missingCategories.join(', ')}.`,
      responsibleTask: 'Preparation Checklist',
      correctionInstruction: `Add actionable tasks covering: ${missingCategories.join(', ')}.`,
    });
  }

  const invalidDeadlineItems = list.filter(
    (item) => !item.deadline || (input.eventDate && item.deadline > input.eventDate)
  );
  if (invalidDeadlineItems.length > 0) {
    issues.push({
      id: 'val-checklist-deadlines',
      domain: 'Checklist',
      severity: 'MEDIUM',
      title: 'Checklist deadline after event date',
      description: `${invalidDeadlineItems.length} task(s) have missing deadlines or deadlines scheduled after the event date (${input.eventDate}).`,
      responsibleTask: 'Task Deadlines',
      correctionInstruction: 'Set all checklist deadlines on or before the event date.',
    });
  }

  // Verify Mastermind task dependencies
  const missingTaskCoverage = tasks.filter(
    (mt) => !list.some((ci) => ci.sourceTaskId === mt.id || ci.category === mt.category)
  );
  if (missingTaskCoverage.length > 0) {
    issues.push({
      id: 'val-checklist-unmapped-deps',
      domain: 'Checklist',
      severity: 'MEDIUM',
      title: 'Unfulfilled Mastermind strategic tasks',
      description: `${missingTaskCoverage.length} strategic task(s) from Mastermind lack corresponding execution checklist items.`,
      responsibleTask: missingTaskCoverage[0].name,
      correctionInstruction: 'Generate checklist tasks for every Mastermind strategic workstream.',
    });
  }

  const checklistChecks = [
    {
      label: 'Covers Venue, Catering, Equipment, Guest Mgmt & Emergency',
      passed: missingCategories.length === 0,
    },
    {
      label: 'All deadlines on or before event date',
      passed: invalidDeadlineItems.length === 0,
    },
    {
      label: 'All Mastermind dependencies covered',
      passed: missingTaskCoverage.length === 0,
    },
  ];

  // =========================================================
  // D. PRACTICALITY VALIDATION
  // =========================================================
  const profile = getEventProfile(input.eventType);
  const perGuestBudget = input.guests > 0 ? input.budget / input.guests : 0;
  const daysUntil = getDaysUntilEvent(input.eventDate);

  const isUnderfundedPerGuest = perGuestBudget < profile.minPerGuestINR;
  if (isUnderfundedPerGuest) {
    issues.push({
      id: 'val-practical-low-per-guest',
      domain: 'Practicality',
      severity: perGuestBudget < profile.minPerGuestINR * 0.5 ? 'HIGH' : 'MEDIUM',
      title: 'Tight per-guest budget constraint',
      description: `Estimated ₹${Math.round(perGuestBudget).toLocaleString('en-IN')}/guest is below the typical minimum baseline (₹${profile.minPerGuestINR}/guest) for a ${input.eventType}. Prioritize core venue/refreshments and consider potluck, campus sponsorship, or trimmed guest count.`,
      responsibleTask: 'Budget & Scope Feasibility',
      correctionInstruction: 'Shift non-essential funds (decorations/photography) to Venue, Food, and Emergency Reserve, and flag scope risk transparently.',
    });
  }

  if (daysUntil !== null && daysUntil <= 5) {
    issues.push({
      id: 'val-practical-short-lead-time',
      domain: 'Practicality',
      severity: daysUntil <= 1 ? 'HIGH' : 'MEDIUM',
      title: 'Compressed preparation lead time',
      description: `Event is only ${daysUntil} day(s) away. Vendor booking turnaround and guest RSVP confirmation carry elevated schedule risk.`,
      responsibleTask: 'Lead-Time Contingency',
      correctionInstruction: 'Compress pre-event checklist deadlines to immediate action and verify backup vendors.',
    });
  }

  if (input.venueSetting === 'outdoor' && !list.some((i) => /weather|tent|rain|backup|canopy/i.test(`${i.name} ${i.description}`))) {
    issues.push({
      id: 'val-practical-outdoor-weather',
      domain: 'Practicality',
      severity: 'HIGH',
      title: 'Missing outdoor weather contingency',
      description: 'Event is configured as Outdoor, but no weather shelter or rain backup task is in the checklist.',
      responsibleTask: 'Emergency Arrangements',
      correctionInstruction: 'Add a mandatory weather contingency / covered canopy & power protection task.',
    });
  }

  if (input.guests >= 250 && !list.some((i) => /crowd|security|volunteer|marshal|first aid/i.test(`${i.name} ${i.description}`))) {
    issues.push({
      id: 'val-practical-crowd-safety',
      domain: 'Practicality',
      severity: 'HIGH',
      title: 'Missing large-crowd safety & marshaling plan',
      description: `With ${input.guests} guests, crowd entry control, queue lanes, and first-aid readiness are mandatory.`,
      responsibleTask: 'Guest & Crowd Safety',
      correctionInstruction: 'Add crowd management, volunteer marshals, and first-aid station tasks to the checklist.',
    });
  }

  const practicalityChecks = [
    {
      label: `Per-guest budget viability (>= ₹${profile.minPerGuestINR}/guest)`,
      passed: !isUnderfundedPerGuest,
    },
    {
      label: 'Preparation lead time >= 6 days',
      passed: daysUntil === null || daysUntil > 5,
    },
    {
      label: 'Venue & crowd safety contingencies covered',
      passed: !issues.some((i) => i.id === 'val-practical-outdoor-weather' || i.id === 'val-practical-crowd-safety'),
    },
  ];

  // Aggregate status
  const highCount = issues.filter((i) => i.severity === 'HIGH').length;
  const mediumCount = issues.filter((i) => i.severity === 'MEDIUM').length;
  const lowCount = issues.filter((i) => i.severity === 'LOW').length;

  const domainStatus = {
    Budget: issues.some((i) => i.domain === 'Budget' && i.severity === 'HIGH')
      ? 'FAILED'
      : issues.some((i) => i.domain === 'Budget')
        ? 'WARNING'
        : 'PASSED',
    Schedule: issues.some((i) => i.domain === 'Schedule' && i.severity === 'HIGH')
      ? 'FAILED'
      : issues.some((i) => i.domain === 'Schedule')
        ? 'WARNING'
        : 'PASSED',
    Checklist: issues.some((i) => i.domain === 'Checklist' && i.severity === 'HIGH')
      ? 'FAILED'
      : issues.some((i) => i.domain === 'Checklist')
        ? 'WARNING'
        : 'PASSED',
    Practicality: issues.some((i) => i.domain === 'Practicality' && i.severity === 'HIGH')
      ? 'FAILED'
      : issues.some((i) => i.domain === 'Practicality')
        ? 'WARNING'
        : 'PASSED',
  };

  return {
    isApproved: highCount === 0,
    approvalStatus:
      highCount === 0
        ? mediumCount === 0
          ? 'APPROVED'
          : 'APPROVED_WITH_WARNINGS'
        : 'NEEDS_CORRECTION',
    counts: {
      total: issues.length,
      high: highCount,
      medium: mediumCount,
      low: lowCount,
    },
    domainStatus,
    checks: {
      Budget: budgetChecks,
      Schedule: scheduleChecks,
      Checklist: checklistChecks,
      Practicality: practicalityChecks,
    },
    issues,
  };
}
