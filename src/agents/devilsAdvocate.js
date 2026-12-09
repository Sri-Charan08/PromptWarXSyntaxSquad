import { runPlanValidation } from '../services/validationService.js';

/**
 * AGENT 3: DEVIL'S ADVOCATE (Quality Controller & Risk Analyst)
 * Audits Workhorse's complete plan across Budget, Schedule, Checklist, and Practicality,
 * assigns severities, produces structured correction instructions, and determines approval.
 */
export function runDevilsAdvocate(eventData, cycleNumber = 1) {
  const validation = runPlanValidation(eventData);
  const logs = [];
  const decisions = [];

  const { issues, counts, domainStatus, checks } = validation;

  // Determine whether Workhorse can realistically fix remaining issues in a correction cycle
  const fixableIssues = issues.filter(
    (i) =>
      i.domain === 'Budget' ||
      i.domain === 'Schedule' ||
      i.domain === 'Checklist' ||
      i.id === 'val-practical-outdoor-weather' ||
      i.id === 'val-practical-crowd-safety'
  );

  const structuralWarnings = issues.filter(
    (i) =>
      i.id === 'val-practical-low-per-guest' ||
      i.id === 'val-practical-short-lead-time'
  );

  if (issues.length === 0) {
    logs.push({
      agent: "DEVIL'S ADVOCATE",
      message: `Cycle ${cycleNumber} validation passed across Budget, Schedule, Checklist, and Practicality (0 issues).`,
    });
    decisions.push('All mandatory and practicality checks passed cleanly.');
  } else {
    const topIssues = issues.slice(0, 3).map((i) => `${i.severity}: ${i.title}`).join('; ');
    logs.push({
      agent: "DEVIL'S ADVOCATE",
      message: `Cycle ${cycleNumber} detected ${counts.total} issue(s) [HIGH:${counts.high}, MED:${counts.medium}, LOW:${counts.low}] — ${topIssues}.`,
    });

    if (fixableIssues.length > 0) {
      logs.push({
        agent: "DEVIL'S ADVOCATE",
        message: `Correction requested from Workhorse for ${fixableIssues.length} actionable issue(s).`,
      });
      decisions.push(`Returned ${fixableIssues.length} actionable issue(s) to Workhorse with explicit fix instructions.`);
    } else if (structuralWarnings.length > 0) {
      decisions.push(
        `Flagged ${structuralWarnings.length} real-world constraint warning(s) (tight budget/lead time) for transparent user visibility.`
      );
    }
  }

  const requiresCorrection = fixableIssues.length > 0;
  const isApproved = counts.high === 0;

  let approvalStatus = 'APPROVED';
  if (counts.high > 0) {
    approvalStatus = 'NEEDS_CORRECTION';
  } else if (counts.medium > 0 || counts.low > 0) {
    approvalStatus = 'APPROVED_WITH_WARNINGS';
  }

  return {
    agentName: "Devil's Advocate",
    role: 'Quality Controller & Risk Analyst',
    cycleNumber,
    isApproved,
    requiresCorrection,
    approvalStatus,
    counts,
    domainStatus,
    checks,
    issues,
    fixableIssues,
    structuralWarnings,
    decisions,
    logs,
  };
}
