import { describe, it, expect, beforeEach } from 'vitest';
import { validateEventInput } from '../src/utils/validators.js';
import {
  autoFixCurrentPlan,
  orchestrateEventPlan,
  revalidateManualPlan,
} from '../src/agents/agentOrchestrator.js';
import { recalculateBudgetMetrics } from '../src/services/budgetService.js';
import { detectScheduleConflicts } from '../src/services/scheduleService.js';
import {
  loadActivePlan,
  loadSavedPlans,
  savePlan,
} from '../src/services/storageService.js';

function futureDateISO(days = 20) {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pastDateISO(days = 5) {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

describe('TriPlan AI — Complete Multi-Agent Test Suite (Tests 1-14)', () => {
  beforeEach(() => {
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    };
  });

  it('TEST 1: Birthday party with 50 guests and limited budget', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Birthday Bash',
      eventType: 'Birthday Party',
      eventDate: futureDateISO(15),
      budget: 25000,
      guests: 50,
      venueSetting: 'indoor',
      timeSlot: 'evening',
      preferredDurationHours: 4,
    });

    expect(plan.budget.totalAllocated).toBeLessThanOrEqual(25000);
    expect(plan.budget.categories).toHaveLength(8);
    expect(plan.schedule.length).toBeGreaterThanOrEqual(8);
    expect(detectScheduleConflicts(plan.schedule, plan.input)).toHaveLength(0);
    expect(plan.checklist.some((c) => /cake/i.test(c.name))).toBe(true);
    expect(['APPROVED', 'APPROVED_WITH_WARNINGS']).toContain(plan.finalApprovalStatus);
  });

  it('TEST 2: College festival with 500 guests and larger budget', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Annual TechFest',
      eventType: 'College Festival',
      eventDate: futureDateISO(30),
      budget: 500000,
      guests: 500,
      venueSetting: 'outdoor',
      timeSlot: 'morning',
      preferredDurationHours: 9,
    });

    expect(plan.scaleTier.code).toBe('MEGA');
    expect(plan.tasks.some((t) => /crowd/i.test(t.name))).toBe(true);
    expect(plan.tasks.some((t) => /weather/i.test(t.name))).toBe(true);
    expect(plan.tasks.some((t) => /campus/i.test(t.name))).toBe(true);
    expect(plan.budget.totalAllocated).toBeLessThanOrEqual(500000);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 3: Workshop with 100 guests and moderate budget', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Cloud Architecture Workshop',
      eventType: 'Workshop',
      eventDate: futureDateISO(12),
      budget: 80000,
      guests: 100,
      venueSetting: 'indoor',
      timeSlot: 'morning',
      preferredDurationHours: 6,
    });

    expect(plan.checklist.some((c) => /workshop kits|handouts/i.test(c.name))).toBe(true);
    expect(plan.schedule.some((s) => /hands-on|lab/i.test(s.activityName))).toBe(true);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 4: Wedding with 300 guests', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Royal Reception',
      eventType: 'Wedding',
      eventDate: futureDateISO(45),
      budget: 900000,
      guests: 300,
      venueSetting: 'hybrid',
      timeSlot: 'evening',
      preferredDurationHours: 8,
    });

    const food = plan.budget.categories.find((c) => c.key === 'food');
    const venue = plan.budget.categories.find((c) => c.key === 'venue');
    expect(food.allocated + venue.allocated).toBeGreaterThan(450000);
    expect(plan.checklist.some((c) => /seating chart/i.test(c.name))).toBe(true);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 5: Very low budget flags practicality warning transparently', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Shoestring Meetup',
      eventType: 'Corporate Event',
      eventDate: futureDateISO(14),
      budget: 5000,
      guests: 100,
      venueSetting: 'indoor',
      timeSlot: 'afternoon',
    });

    expect(plan.budget.totalAllocated).toBeLessThanOrEqual(5000);
    expect(
      plan.validation.issues.some((i) => i.id === 'val-practical-low-per-guest')
    ).toBe(true);
    expect(plan.finalApprovalStatus).not.toBe('APPROVED');
  });

  it('TEST 6: Invalid guest count rejected by validator', () => {
    const zeroGuests = validateEventInput({
      eventType: 'Birthday Party',
      eventDate: futureDateISO(10),
      budget: 20000,
      guests: 0,
    });
    expect(zeroGuests.isValid).toBe(false);
    expect(zeroGuests.errors.guests).toBeTruthy();

    const decimalGuests = validateEventInput({
      eventType: 'Birthday Party',
      eventDate: futureDateISO(10),
      budget: 20000,
      guests: 12.5,
    });
    expect(decimalGuests.isValid).toBe(false);

    const megaInvalid = validateEventInput({
      eventType: 'College Festival',
      eventDate: futureDateISO(10),
      budget: 20000,
      guests: 100000,
    });
    expect(megaInvalid.isValid).toBe(false);
  });

  it('TEST 7: Past event date rejected by validator', () => {
    const result = validateEventInput({
      eventType: 'Workshop',
      eventDate: pastDateISO(3),
      budget: 50000,
      guests: 40,
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.eventDate).toMatch(/past/i);
  });

  it('TEST 8: Budget allocation exceeding available budget caught & fixed by Devil’s Advocate + Workhorse', () => {
    const plan = orchestrateEventPlan(
      {
        eventName: 'Overspend Audit Test',
        eventType: 'Conference',
        eventDate: futureDateISO(20),
        budget: 200000,
        guests: 120,
      },
      {
        beforeFirstReview: (draft) => {
          const inflated = draft.budget.categories.map((c) => ({
            ...c,
            allocated: c.allocated + 15000,
          }));
          return {
            ...draft,
            budget: recalculateBudgetMetrics(inflated, draft.budget.totalBudget, draft.input),
          };
        },
      }
    );

    expect(plan.cycleCount).toBeGreaterThanOrEqual(2);
    expect(plan.correctionHistory[0].issues.some((i) => i.id === 'val-budget-overspend')).toBe(
      true
    );
    expect(plan.budget.isOverBudget).toBe(false);
    expect(plan.budget.totalAllocated).toBeLessThanOrEqual(200000);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 9: Overlapping schedule activities caught & repaired', () => {
    const plan = orchestrateEventPlan(
      {
        eventName: 'Overlap Audit Test',
        eventType: 'Cultural Event',
        eventDate: futureDateISO(18),
        budget: 150000,
        guests: 150,
      },
      {
        beforeFirstReview: (draft) => {
          const brokenSchedule = draft.schedule.map((item, idx) =>
            idx === 4 ? { ...item, startTime: draft.schedule[3].startTime } : item
          );
          return { ...draft, schedule: brokenSchedule };
        },
      }
    );

    expect(plan.cycleCount).toBeGreaterThanOrEqual(2);
    expect(
      plan.correctionHistory[0].issues.some((i) => i.domain === 'Schedule')
    ).toBe(true);
    expect(detectScheduleConflicts(plan.schedule, plan.input)).toHaveLength(0);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 10: Missing essential checklist items caught & restored', () => {
    const plan = orchestrateEventPlan(
      {
        eventName: 'Checklist Audit Test',
        eventType: 'Workshop',
        eventDate: futureDateISO(15),
        budget: 90000,
        guests: 80,
      },
      {
        beforeFirstReview: (draft) => ({
          ...draft,
          checklist: draft.checklist.filter(
            (c) => c.category !== 'Emergency' && c.category !== 'Equipment'
          ),
        }),
      }
    );

    expect(plan.cycleCount).toBeGreaterThanOrEqual(2);
    expect(
      plan.correctionHistory[0].issues.some((i) => i.id === 'val-checklist-missing-essential')
    ).toBe(true);
    expect(plan.checklist.some((c) => c.category === 'Emergency')).toBe(true);
    expect(plan.checklist.some((c) => c.category === 'Equipment')).toBe(true);
    expect(plan.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 11: Manual budget modification triggers live revalidation', () => {
    const initial = orchestrateEventPlan({
      eventName: 'Manual Edit Flow',
      eventType: 'Corporate Event',
      eventDate: futureDateISO(16),
      budget: 160000,
      guests: 100,
    });

    const editedCats = initial.budget.categories.map((c) =>
      c.key === 'venue' ? { ...c, allocated: c.allocated + 80000 } : c
    );
    const modifiedBudget = recalculateBudgetMetrics(
      editedCats,
      initial.budget.totalBudget,
      initial.input
    );

    const revalidated = revalidateManualPlan(
      { ...initial, budget: modifiedBudget },
      'Manual Budget Edit'
    );
    expect(revalidated.finalApprovalStatus).toBe('UNRESOLVED_CRITICAL_ISSUES');
    expect(revalidated.validation.counts.high).toBeGreaterThan(0);
    expect(revalidated.executionLog.some((l) => /Manual change/i.test(l.message))).toBe(true);
  });

  it('TEST 12: Agent correction and revalidation restores approved plan', () => {
    const initial = orchestrateEventPlan({
      eventName: 'AutoFix Flow',
      eventType: 'Corporate Event',
      eventDate: futureDateISO(16),
      budget: 160000,
      guests: 100,
    });

    const editedCats = initial.budget.categories.map((c) =>
      c.key === 'venue' ? { ...c, allocated: c.allocated + 80000 } : c
    );
    const modifiedBudget = recalculateBudgetMetrics(
      editedCats,
      initial.budget.totalBudget,
      initial.input
    );
    const revalidated = revalidateManualPlan(
      { ...initial, budget: modifiedBudget },
      'Manual Budget Edit'
    );

    const fixed = autoFixCurrentPlan(revalidated);
    expect(fixed.budget.isOverBudget).toBe(false);
    expect(fixed.budget.totalAllocated).toBeLessThanOrEqual(160000);
    expect(fixed.finalApprovalStatus).toBe('APPROVED');
  });

  it('TEST 13: Refresh browser and restore saved event plan from LocalStorage', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Persistence Verification Fest',
      eventType: 'College Festival',
      eventDate: futureDateISO(25),
      budget: 250000,
      guests: 300,
    });

    const saved = savePlan(plan);
    expect(saved).toBe(true);

    const allPlans = loadSavedPlans();
    const restored = loadActivePlan();
    expect(allPlans).toHaveLength(1);
    expect(restored.id).toBe(plan.id);
    expect(restored.input.eventName).toBe('Persistence Verification Fest');
    expect(restored.budget.totalBudget).toBe(250000);
  });

  it('TEST 14: Consolidated Final Report reflects consistent latest plan state', () => {
    const plan = orchestrateEventPlan({
      eventName: 'Executive Summit',
      eventType: 'Conference',
      eventDate: futureDateISO(19),
      budget: 300000,
      guests: 180,
    });

    expect(plan.assumptions.length).toBeGreaterThanOrEqual(4);
    expect(plan.assumptions.some((a) => /estimates/i.test(a))).toBe(true);
    expect(plan.executionLog.some((l) => l.agent === 'MASTERMIND')).toBe(true);
    expect(plan.executionLog.some((l) => l.agent === 'WORKHORSE')).toBe(true);
    expect(plan.executionLog.some((l) => l.agent === "DEVIL'S ADVOCATE")).toBe(true);
    expect(plan.executionLog.some((l) => l.agent === 'ORCHESTRATOR')).toBe(true);
  });
});
