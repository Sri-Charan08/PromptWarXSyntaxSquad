import { getTodayISO, subtractDaysFromISO } from '../utils/dateUtils.js';
import {
  generateBudgetAllocation,
  recalculateBudgetMetrics,
  redistributeBudget,
} from '../services/budgetService.js';
import {
  generateEventSchedule,
  resolveScheduleConflicts,
} from '../services/scheduleService.js';

/**
 * AGENT 2: WORKHORSE (Execution Specialist)
 * Converts Mastermind's strategic blueprint into a concrete schedule,
 * mathematical budget split, and actionable checklist with deadlines,
 * and applies targeted corrections when Devil's Advocate flags issues.
 */
export function executeWorkhorseInitial(eventInput, mastermindOutput) {
  const logs = [];
  const decisions = [];

  // 1. Generate chronological schedule
  const schedule = generateEventSchedule(eventInput, mastermindOutput.tasks);
  logs.push({
    agent: 'WORKHORSE',
    message: `Event schedule generated with ${schedule.length} sequential non-overlapping blocks.`,
  });

  // 2. Calculate mathematical budget split
  const budget = generateBudgetAllocation(eventInput);
  logs.push({
    agent: 'WORKHORSE',
    message: `Budget allocation completed across 8 categories (Total allocated: ₹${budget.totalAllocated.toLocaleString('en-IN')} / ₹${budget.totalBudget.toLocaleString('en-IN')}).`,
  });

  // 3. Build actionable checklist mapped to Mastermind tasks
  const today = getTodayISO();
  const checklist = mastermindOutput.tasks.map((task, idx) => {
    const targetDeadline = subtractDaysFromISO(eventInput.eventDate, task.recommendedLeadDays || 3);
    const clampedDeadline =
      targetDeadline < today
        ? today
        : targetDeadline > eventInput.eventDate
          ? eventInput.eventDate
          : targetDeadline;

    return {
      id: `chk-${idx + 1}`,
      sourceTaskId: task.id,
      name: task.name,
      description: task.rationale,
      category: task.category,
      priority: task.priority,
      deadline: clampedDeadline,
      dependencies: task.dependencies || [],
      completed: false,
    };
  });

  logs.push({
    agent: 'WORKHORSE',
    message: `Preparation checklist generated with ${checklist.length} actionable tasks and deadlines.`,
  });

  decisions.push(`Generated ${schedule.length} chronological timeline entries for ${eventInput.timeSlot} slot.`);
  decisions.push(`Split ₹${budget.totalBudget.toLocaleString('en-IN')} mathematically with ${budget.categories.find((c) => c.key === 'emergency')?.percentage || 0}% emergency reserve.`);
  decisions.push(`Mapped all ${checklist.length} Mastermind workstreams to deadlined checklist items.`);

  return {
    agentName: 'Workhorse',
    role: 'Execution Specialist',
    schedule,
    budget,
    checklist,
    decisions,
    logs,
  };
}

/**
 * Applies targeted fixes based on Devil's Advocate's structured issue report.
 */
export function applyWorkhorseCorrections(currentPlan, reviewReport, eventInput) {
  const logs = [];
  const decisions = [];
  const appliedFixes = [];

  let updatedBudget = currentPlan.budget;
  let updatedSchedule = [...currentPlan.schedule];
  let updatedChecklist = [...currentPlan.checklist];

  const issues = reviewReport.issues || [];
  const today = getTodayISO();

  const hasBudgetIssue = issues.some((i) => i.domain === 'Budget');
  const hasScheduleIssue = issues.some((i) => i.domain === 'Schedule');
  const hasLowPerGuestIssue = issues.some((i) => i.id === 'val-practical-low-per-guest');

  // 1. Fix Budget Issues
  if (hasBudgetIssue || hasLowPerGuestIssue) {
    let workingBudget = {
      ...updatedBudget,
      categories: updatedBudget.categories.map((c) => ({ ...c })),
    };

    // If food was zeroed out for >= 20 guests, restore minimum food allocation from discretionary
    const foodCat = workingBudget.categories.find((c) => c.key === 'food');
    if (foodCat && eventInput.guests >= 20 && foodCat.allocated <= 0) {
      const targetFood = Math.round(workingBudget.totalBudget * 0.25);
      foodCat.allocated = targetFood;
    }

    // If tight per-guest budget, prioritize Venue, Food & Emergency over Decor/Photo/Misc
    if (hasLowPerGuestIssue) {
      const decor = workingBudget.categories.find((c) => c.key === 'decorations');
      const photo = workingBudget.categories.find((c) => c.key === 'photography');
      const misc = workingBudget.categories.find((c) => c.key === 'miscellaneous');
      const food = workingBudget.categories.find((c) => c.key === 'food');

      let reclaimed = 0;
      [decor, photo, misc].forEach((cat) => {
        if (cat && cat.allocated > 0) {
          const cut = Math.floor(cat.allocated * 0.45);
          cat.allocated -= cut;
          reclaimed += cut;
        }
      });
      if (food && reclaimed > 0) {
        food.allocated += reclaimed;
        appliedFixes.push('Reallocated 45% of discretionary decor/photo/misc budget toward guest catering.');
      }
    }

    updatedBudget = redistributeBudget(workingBudget, eventInput, { minEmergencyShare: 0.06 });
    updatedBudget = recalculateBudgetMetrics(updatedBudget.categories, updatedBudget.totalBudget, eventInput);

    logs.push({
      agent: 'WORKHORSE',
      message: `Budget redistributed via Smart Budget Guard (Total allocated: ₹${updatedBudget.totalAllocated.toLocaleString('en-IN')}, Remaining: ₹${updatedBudget.remaining.toLocaleString('en-IN')}).`,
    });
    decisions.push('Rebalanced category allocations to resolve overspend/reserve deficits.');
    appliedFixes.push('Redistributed budget within available funds while protecting essential categories.');
  }

  // 2. Fix Schedule Issues
  if (hasScheduleIssue) {
    updatedSchedule = resolveScheduleConflicts(updatedSchedule, eventInput);
    logs.push({
      agent: 'WORKHORSE',
      message: `Schedule conflicts resolved and timings re-sequenced (${updatedSchedule.length} chronological blocks).`,
    });
    decisions.push('Resolved overlapping or invalid activity ranges and verified setup/cleanup buffers.');
    appliedFixes.push('Eliminated schedule overlaps and ensured adequate prep/cleanup windows.');
  }

  // 3. Fix Checklist Issues
  const missingEssential = issues.find((i) => i.id === 'val-checklist-missing-essential');
  if (missingEssential) {
    const essentialDefaults = [
      {
        category: 'Venue',
        name: 'Confirm Venue Capacity, Layout & Utility Access',
        description: 'Verify seating capacity, exits, restrooms, and power outlets.',
        priority: 'HIGH',
      },
      {
        category: 'Catering',
        name: 'Finalize Catering Menu, Water Stations & Serving Counts',
        description: `Confirm refreshments and serving logistics for ${eventInput.guests} guests.`,
        priority: 'HIGH',
      },
      {
        category: 'Equipment',
        name: 'Confirm PA Sound, Microphones & Presentation AV Gear',
        description: 'Prepare speaker cables, adapters, and backup microphones.',
        priority: 'HIGH',
      },
      {
        category: 'Guest Management',
        name: 'Prepare Guest List, Check-In Desk & Signage',
        description: 'Track RSVPs and organize entry check-in smoothly.',
        priority: 'HIGH',
      },
      {
        category: 'Emergency',
        name: 'Assemble First-Aid Kit & Emergency Contact Sheet',
        description: 'Keep emergency numbers, medical kit, and contingency plan ready.',
        priority: 'HIGH',
      },
    ];

    for (const def of essentialDefaults) {
      const exists = updatedChecklist.some((item) => {
        const c = (item.category || '').toLowerCase();
        if (def.category === 'Catering') return c.includes('catering') || c.includes('food');
        return c.includes(def.category.toLowerCase());
      });
      if (!exists) {
        updatedChecklist.push({
          id: `chk-fix-${updatedChecklist.length + 1}`,
          sourceTaskId: `task-fix-${def.category.toLowerCase()}`,
          name: def.name,
          description: def.description,
          category: def.category,
          priority: def.priority,
          deadline: today <= eventInput.eventDate ? today : eventInput.eventDate,
          dependencies: [],
          completed: false,
        });
      }
    }
    appliedFixes.push('Added missing essential operational tasks to preparation checklist.');
  }

  // Fix invalid deadlines
  let fixedDeadlines = 0;
  updatedChecklist = updatedChecklist.map((item) => {
    if (!item.deadline || (eventInput.eventDate && item.deadline > eventInput.eventDate)) {
      fixedDeadlines += 1;
      return {
        ...item,
        deadline: eventInput.eventDate || today,
      };
    }
    return item;
  });
  if (fixedDeadlines > 0) {
    appliedFixes.push(`Corrected ${fixedDeadlines} checklist deadline(s) to fall on or before event date.`);
  }

  // Fix unmapped Mastermind dependencies
  const unmappedTasks = (currentPlan.tasks || []).filter(
    (mt) => !updatedChecklist.some((ci) => ci.sourceTaskId === mt.id || ci.category === mt.category)
  );
  if (unmappedTasks.length > 0) {
    unmappedTasks.forEach((mt) => {
      updatedChecklist.push({
        id: `chk-dep-${updatedChecklist.length + 1}`,
        sourceTaskId: mt.id,
        name: mt.name,
        description: mt.rationale,
        category: mt.category,
        priority: mt.priority,
        deadline: eventInput.eventDate || today,
        dependencies: mt.dependencies || [],
        completed: false,
      });
    });
    appliedFixes.push(`Mapped ${unmappedTasks.length} missing Mastermind workstream(s) into checklist.`);
  }

  // Fix Outdoor Weather Contingency
  if (issues.some((i) => i.id === 'val-practical-outdoor-weather')) {
    updatedChecklist.push({
      id: `chk-weather-${updatedChecklist.length + 1}`,
      sourceTaskId: 'task-weather',
      name: 'Outdoor Weather Canopy, Rain Backup & Waterproof Power Plan',
      description: 'Arrange covered tenting, waterproof cable covers, and portable backup generator.',
      category: 'Emergency',
      priority: 'HIGH',
      deadline: subtractDaysFromISO(eventInput.eventDate, 2) < today ? today : subtractDaysFromISO(eventInput.eventDate, 2),
      dependencies: ['task-venue'],
      completed: false,
    });
    appliedFixes.push('Added mandatory outdoor weather shelter & power protection checklist item.');
  }

  // Fix Crowd Safety
  if (issues.some((i) => i.id === 'val-practical-crowd-safety')) {
    updatedChecklist.push({
      id: `chk-crowd-${updatedChecklist.length + 1}`,
      sourceTaskId: 'task-crowd-safety',
      name: 'Large-Crowd Marshaling, Entry Queues & First-Aid Station',
      description: `Assign crowd control volunteers, signage lanes, and medical station for ${eventInput.guests} guests.`,
      category: 'Guest Management',
      priority: 'HIGH',
      deadline: subtractDaysFromISO(eventInput.eventDate, 3) < today ? today : subtractDaysFromISO(eventInput.eventDate, 3),
      dependencies: ['task-venue'],
      completed: false,
    });
    appliedFixes.push('Added crowd safety marshaling and first-aid readiness task.');
  }

  // Compress deadlines on short lead-time warning
  if (issues.some((i) => i.id === 'val-practical-short-lead-time')) {
    updatedChecklist = updatedChecklist.map((item) => ({
      ...item,
      priority: item.priority === 'LOW' ? 'MEDIUM' : item.priority,
      deadline: item.deadline > eventInput.eventDate ? eventInput.eventDate : item.deadline,
    }));
    appliedFixes.push('Elevated task urgency to reflect compressed preparation lead time.');
  }

  if (appliedFixes.length > 0 && !hasBudgetIssue && !hasScheduleIssue) {
    logs.push({
      agent: 'WORKHORSE',
      message: `Applied ${appliedFixes.length} checklist & contingency correction(s).`,
    });
  }

  return {
    budget: updatedBudget,
    schedule: updatedSchedule,
    checklist: updatedChecklist,
    appliedFixes,
    decisions,
    logs,
  };
}
