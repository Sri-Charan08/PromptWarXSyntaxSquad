import { validateEventInput } from '../utils/validators.js';
import { runMastermind } from './mastermind.js';
import {
  applyWorkhorseCorrections,
  executeWorkhorseInitial,
} from './workhorse.js';
import { runDevilsAdvocate } from './devilsAdvocate.js';

export const MAX_CORRECTION_CYCLES = 3;

function createLogEntry(agent, message, cycle = 0) {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    agent,
    cycle,
    message,
  };
}

/**
 * Central Multi-Agent Orchestrator
 * Coordinates: Mastermind -> Workhorse -> Devil's Advocate
 * and executes up to MAX_CORRECTION_CYCLES (3) correction loops when issues are detected.
 *
 * Optional `testInjection` callback allows automated test suites (or stress checks)
 * to inspect or inject controlled Workhorse defects before Devil's Advocate reviews.
 */
export function orchestrateEventPlan(rawInput, options = {}) {
  const validationResult = validateEventInput(rawInput);
  if (!validationResult.isValid) {
    throw new Error(
      `Invalid event input: ${Object.values(validationResult.errors).join(' ')}`
    );
  }

  const input = validationResult.normalized;
  const executionLog = [];
  const correctionHistory = [];

  // =====================================================
  // STAGE 1: MASTERMIND (Strategic Planning)
  // =====================================================
  const mastermindOut = runMastermind(input);
  mastermindOut.logs.forEach((l) =>
    executionLog.push(createLogEntry(l.agent, l.message, 0))
  );

  // =====================================================
  // STAGE 2: WORKHORSE (Initial Plan Execution)
  // =====================================================
  const workhorseOut = executeWorkhorseInitial(input, mastermindOut);
  workhorseOut.logs.forEach((l) =>
    executionLog.push(createLogEntry(l.agent, l.message, 1))
  );

  let currentPlan = {
    input,
    tasks: mastermindOut.tasks,
    assumptions: mastermindOut.assumptions,
    scaleTier: mastermindOut.scaleTier,
    strategySummary: mastermindOut.strategySummary,
    schedule: workhorseOut.schedule,
    budget: workhorseOut.budget,
    checklist: workhorseOut.checklist,
  };

  // Optional hook for testing Devil's Advocate catching real faults
  if (typeof options.beforeFirstReview === 'function') {
    currentPlan = options.beforeFirstReview(currentPlan);
  }

  // =====================================================
  // STAGE 3: DEVIL'S ADVOCATE & CORRECTION LOOP (Max 3 cycles)
  // =====================================================
  let cycle = 1;
  let reviewReport = null;
  let totalCorrectionsApplied = 0;
  let workhorseDecisions = [...workhorseOut.decisions];
  let devilsDecisions = [];

  while (cycle <= MAX_CORRECTION_CYCLES) {
    reviewReport = runDevilsAdvocate(currentPlan, cycle);
    reviewReport.logs.forEach((l) =>
      executionLog.push(createLogEntry(l.agent, l.message, cycle))
    );
    devilsDecisions = [...reviewReport.decisions];

    const cycleRecord = {
      cycle,
      issuesFound: reviewReport.counts.total,
      highSeverityCount: reviewReport.counts.high,
      issues: reviewReport.issues.map((i) => ({
        id: i.id,
        domain: i.domain,
        severity: i.severity,
        title: i.title,
        description: i.description,
      })),
      fixesApplied: [],
      statusAfterReview: reviewReport.approvalStatus,
    };

    if (!reviewReport.requiresCorrection) {
      correctionHistory.push(cycleRecord);
      break;
    }

    if (cycle === MAX_CORRECTION_CYCLES) {
      // Max cycles reached and issues still remain
      correctionHistory.push(cycleRecord);
      break;
    }

    // Send back to Workhorse for targeted correction
    const correction = applyWorkhorseCorrections(currentPlan, reviewReport, input);
    currentPlan = {
      ...currentPlan,
      budget: correction.budget,
      schedule: correction.schedule,
      checklist: correction.checklist,
    };

    correction.logs.forEach((l) =>
      executionLog.push(createLogEntry(l.agent, l.message, cycle))
    );
    workhorseDecisions = [...workhorseDecisions, ...correction.decisions];
    totalCorrectionsApplied += correction.appliedFixes.length;

    cycleRecord.fixesApplied = correction.appliedFixes;
    correctionHistory.push(cycleRecord);

    cycle += 1;
  }

  // Final status determination (never falsely mark unresolved HIGH issues as approved!)
  const hasUnresolvedCritical = reviewReport.counts.high > 0;
  const finalApprovalStatus = hasUnresolvedCritical
    ? 'UNRESOLVED_CRITICAL_ISSUES'
    : reviewReport.approvalStatus;

  if (finalApprovalStatus === 'APPROVED') {
    executionLog.push(
      createLogEntry('ORCHESTRATOR', 'Event plan approved with all checks passing.', cycle)
    );
  } else if (finalApprovalStatus === 'APPROVED_WITH_WARNINGS') {
    executionLog.push(
      createLogEntry(
        'ORCHESTRATOR',
        `Event plan conditionally approved with ${reviewReport.counts.total} transparent advisory warning(s).`,
        cycle
      )
    );
  } else {
    executionLog.push(
      createLogEntry(
        'ORCHESTRATOR',
        `Review reached limit (${MAX_CORRECTION_CYCLES} cycles) with ${reviewReport.counts.high} unresolved critical issue(s) displayed transparently.`,
        cycle
      )
    );
  }

  const agentStates = {
    mastermind: {
      name: 'Mastermind',
      role: 'Strategic Planner',
      status: 'Completed',
      assignedTasks: 1,
      completedTasks: 1,
      decisions: mastermindOut.decisions,
    },
    workhorse: {
      name: 'Workhorse',
      role: 'Execution Specialist',
      status: hasUnresolvedCritical ? 'Correction required' : 'Completed',
      assignedTasks: mastermindOut.tasks.length + totalCorrectionsApplied,
      completedTasks: mastermindOut.tasks.length + totalCorrectionsApplied,
      decisions: workhorseDecisions.slice(-5),
    },
    devilsAdvocate: {
      name: "Devil's Advocate",
      role: 'Quality Controller & Risk Analyst',
      status:
        finalApprovalStatus === 'APPROVED'
          ? 'Approved'
          : finalApprovalStatus === 'APPROVED_WITH_WARNINGS'
            ? 'Approved'
            : 'Correction required',
      assignedTasks: cycle,
      completedTasks: cycle,
      decisions: devilsDecisions,
    },
  };

  const planId = options.planId || `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    id: planId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...currentPlan,
    validation: {
      ...reviewReport,
      approvalStatus: finalApprovalStatus,
      isApproved: !hasUnresolvedCritical,
    },
    cycleCount: cycle,
    maxCycles: MAX_CORRECTION_CYCLES,
    finalApprovalStatus,
    correctionHistory,
    executionLog,
    agentStates,
  };
}

/**
 * Revalidates a plan after manual user edits to Schedule, Budget, or Checklist.
 */
export function revalidateManualPlan(plan, sourceArea = 'Manual Edit') {
  const reviewReport = runDevilsAdvocate(plan, (plan.cycleCount || 1) + 1);
  const hasUnresolvedCritical = reviewReport.counts.high > 0;
  const finalApprovalStatus = hasUnresolvedCritical
    ? 'UNRESOLVED_CRITICAL_ISSUES'
    : reviewReport.approvalStatus;

  const newLogs = [
    createLogEntry('ORCHESTRATOR', `Manual change in ${sourceArea} triggered live revalidation.`, plan.cycleCount || 1),
    ...reviewReport.logs.map((l) => createLogEntry(l.agent, l.message, plan.cycleCount || 1)),
  ];

  return {
    ...plan,
    updatedAt: new Date().toISOString(),
    validation: {
      ...reviewReport,
      approvalStatus: finalApprovalStatus,
      isApproved: !hasUnresolvedCritical,
    },
    finalApprovalStatus,
    executionLog: [...(plan.executionLog || []), ...newLogs],
    agentStates: {
      ...plan.agentStates,
      workhorse: {
        ...plan.agentStates.workhorse,
        status: hasUnresolvedCritical ? 'Correction required' : 'Completed',
      },
      devilsAdvocate: {
        ...plan.agentStates.devilsAdvocate,
        status: hasUnresolvedCritical ? 'Correction required' : 'Approved',
        decisions: reviewReport.decisions,
      },
    },
  };
}

/**
 * Triggers an on-demand Workhorse -> Devil's Advocate auto-fix cycle on a manually edited plan.
 */
export function autoFixCurrentPlan(plan) {
  let working = { ...plan };
  let reviewReport = runDevilsAdvocate(working, working.cycleCount || 1);
  const logs = [];
  const fixes = [];

  if (reviewReport.requiresCorrection) {
    const correction = applyWorkhorseCorrections(working, reviewReport, working.input);
    working = {
      ...working,
      budget: correction.budget,
      schedule: correction.schedule,
      checklist: correction.checklist,
    };
    fixes.push(...correction.appliedFixes);
    correction.logs.forEach((l) =>
      logs.push(createLogEntry(l.agent, l.message, (working.cycleCount || 1) + 1))
    );
    reviewReport = runDevilsAdvocate(working, (working.cycleCount || 1) + 1);
    reviewReport.logs.forEach((l) =>
      logs.push(createLogEntry(l.agent, l.message, (working.cycleCount || 1) + 1))
    );
  }

  const hasUnresolvedCritical = reviewReport.counts.high > 0;
  const finalApprovalStatus = hasUnresolvedCritical
    ? 'UNRESOLVED_CRITICAL_ISSUES'
    : reviewReport.approvalStatus;

  return {
    ...working,
    updatedAt: new Date().toISOString(),
    cycleCount: Math.min(MAX_CORRECTION_CYCLES, (working.cycleCount || 1) + 1),
    validation: {
      ...reviewReport,
      approvalStatus: finalApprovalStatus,
      isApproved: !hasUnresolvedCritical,
    },
    finalApprovalStatus,
    correctionHistory: [
      ...(working.correctionHistory || []),
      {
        cycle: (working.cycleCount || 1) + 1,
        issuesFound: reviewReport.counts.total,
        highSeverityCount: reviewReport.counts.high,
        issues: reviewReport.issues.map((i) => ({
          id: i.id,
          domain: i.domain,
          severity: i.severity,
          title: i.title,
          description: i.description,
        })),
        fixesApplied: fixes,
        statusAfterReview: finalApprovalStatus,
      },
    ],
    executionLog: [...(working.executionLog || []), ...logs],
    agentStates: {
      ...working.agentStates,
      workhorse: {
        ...working.agentStates.workhorse,
        status: hasUnresolvedCritical ? 'Correction required' : 'Completed',
        decisions: [
          ...(working.agentStates.workhorse?.decisions || []).slice(-3),
          ...fixes,
        ],
      },
      devilsAdvocate: {
        ...working.agentStates.devilsAdvocate,
        status: hasUnresolvedCritical ? 'Correction required' : 'Approved',
        decisions: reviewReport.decisions,
      },
    },
  };
}
