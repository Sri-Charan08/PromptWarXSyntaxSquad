import { getDaysUntilEvent } from '../utils/dateUtils.js';
import {
  buildPlanningAssumptions,
  getEventProfile,
  getGuestScaleTier,
} from '../services/eventService.js';

/**
 * AGENT 1: MASTERMIND (Strategic Planner)
 * Analyzes user event requirements, determines event-specific context,
 * decomposes the event into categorized, prioritized tasks with dependencies,
 * and emits an initial execution strategy for Workhorse.
 */
export function runMastermind(eventInput) {
  const profile = getEventProfile(eventInput.eventType);
  const scaleTier = getGuestScaleTier(eventInput.guests);
  const daysUntil = getDaysUntilEvent(eventInput.eventDate);
  const perGuestBudget =
    eventInput.guests > 0 ? Math.round(eventInput.budget / eventInput.guests) : 0;

  const decisions = [];
  const logs = [];

  logs.push({
    agent: 'MASTERMIND',
    message: `Analyzed ${eventInput.eventType} requirements for ${eventInput.guests} guests (${scaleTier.tier} tier) with total budget ₹${eventInput.budget.toLocaleString('en-IN')}.`,
  });

  decisions.push(
    `Classified scale as ${scaleTier.tier} (${eventInput.guests} guests, ~₹${perGuestBudget.toLocaleString('en-IN')}/guest).`
  );

  // Core tasks adapted to event context
  const tasks = [
    {
      id: 'task-venue',
      name: `Venue Selection & ${eventInput.venueSetting === 'outdoor' ? 'Outdoor Site ' : ''}Layout`,
      category: 'Venue',
      priority: 'HIGH',
      dependencies: [],
      recommendedLeadDays: 14,
      rationale: `Secure capacity for ${eventInput.guests} guests in a ${eventInput.venueSetting} setting.`,
    },
    {
      id: 'task-catering',
      name: 'Catering & Refreshment Arrangements',
      category: 'Catering',
      priority: 'HIGH',
      dependencies: ['task-venue'],
      recommendedLeadDays: 7,
      rationale: `Plan meal/snack portions and hydration stations for ${eventInput.guests} attendees.`,
    },
    {
      id: 'task-guest',
      name: 'Guest Invitations, RSVP & Check-In Flow',
      category: 'Guest Management',
      priority: 'HIGH',
      dependencies: ['task-venue'],
      recommendedLeadDays: 10,
      rationale: `Manage invites, dietary tracking, and arrival desk throughput for ${eventInput.guests} guests.`,
    },
    {
      id: 'task-decor',
      name: `${eventInput.eventType} Theme & Stage Decoration`,
      category: 'Decoration',
      priority: eventInput.eventType === 'Wedding' || eventInput.eventType === 'Birthday Party' ? 'HIGH' : 'MEDIUM',
      dependencies: ['task-venue'],
      recommendedLeadDays: 5,
      rationale: 'Align signage, stage backdrop, and ambient lighting with event tone.',
    },
    {
      id: 'task-equipment',
      name: 'Audio, Visual & Power Equipment Prep',
      category: 'Equipment',
      priority:
        eventInput.eventType === 'College Festival' ||
        eventInput.eventType === 'Conference' ||
        eventInput.eventType === 'Workshop'
          ? 'HIGH'
          : 'MEDIUM',
      dependencies: ['task-venue'],
      recommendedLeadDays: 4,
      rationale: 'Ensure PA sound, microphones, display screens, and cabling meet room size.',
    },
    {
      id: 'task-photo',
      name: 'Photography & Event Coverage',
      category: 'Photography',
      priority: eventInput.eventType === 'Wedding' ? 'HIGH' : 'LOW',
      dependencies: ['task-venue'],
      recommendedLeadDays: 6,
      rationale: 'Capture key milestones, speaker/guest highlights, and closing moments.',
    },
    {
      id: 'task-transport',
      name: 'Logistics, Material Transit & Parking Plan',
      category: 'Transportation',
      priority: eventInput.guests >= 150 ? 'HIGH' : 'LOW',
      dependencies: ['task-venue'],
      recommendedLeadDays: 4,
      rationale: 'Coordinate vendor unloading windows, equipment delivery, and guest parking.',
    },
    {
      id: 'task-emergency',
      name: 'Emergency, First-Aid & Contingency Readiness',
      category: 'Emergency',
      priority: 'HIGH',
      dependencies: ['task-venue', 'task-equipment'],
      recommendedLeadDays: 3,
      rationale: 'Maintain contingency reserve, first-aid kit, emergency contacts, and backup power plan.',
    },
  ];

  // Add event-specific tasks from profile
  profile.specialTasks.forEach((st, idx) => {
    tasks.push({
      id: `task-spec-${idx + 1}`,
      name: st.name,
      category: st.category,
      priority: st.priority,
      dependencies: ['task-venue'],
      recommendedLeadDays: st.daysBefore,
      rationale: st.desc,
    });
  });

  // Context-aware additions: Outdoor
  if (eventInput.venueSetting === 'outdoor' || eventInput.venueSetting === 'hybrid') {
    tasks.push({
      id: 'task-weather',
      name: 'Weather Shelter Canopy & Outdoor Power Protection',
      category: 'Emergency',
      priority: 'HIGH',
      dependencies: ['task-venue', 'task-equipment'],
      recommendedLeadDays: 3,
      rationale: 'Outdoor/hybrid setup requires rain/wind cover, waterproof cabling, and backup generator.',
    });
    decisions.push('Added Weather Shelter & Power Protection task due to outdoor/hybrid venue preference.');
  }

  // Context-aware additions: Large crowd
  if (eventInput.guests >= 250) {
    tasks.push({
      id: 'task-crowd-safety',
      name: 'Crowd Marshaling, Queue Lanes & First-Aid Station',
      category: 'Guest Management',
      priority: 'HIGH',
      dependencies: ['task-venue', 'task-emergency'],
      recommendedLeadDays: 5,
      rationale: `High attendance (${eventInput.guests} guests) demands structured entry lanes and safety volunteers.`,
    });
    decisions.push(`Added Crowd Marshaling & Safety task for ${eventInput.guests}-guest scale.`);
  }

  // Context-aware additions: Special user requirements
  if (eventInput.specialRequirements) {
    tasks.push({
      id: 'task-custom-req',
      name: `Special Requirement: ${eventInput.specialRequirements.slice(0, 55)}`,
      category: 'Equipment',
      priority: 'HIGH',
      dependencies: ['task-venue'],
      recommendedLeadDays: 3,
      rationale: `Directly addresses user requirement: "${eventInput.specialRequirements}".`,
    });
    decisions.push(`Created dedicated task for user special requirement.`);
  }

  if (daysUntil !== null && daysUntil <= 5) {
    decisions.push(`Detected tight lead time (${daysUntil} days remaining); elevated urgent prioritization.`);
  }

  const assumptions = buildPlanningAssumptions(eventInput, profile, scaleTier);

  logs.push({
    agent: 'MASTERMIND',
    message: `${tasks.length} structured planning tasks decomposed with dependencies and assigned to Workhorse.`,
  });

  return {
    agentName: 'Mastermind',
    role: 'Strategic Planner',
    scaleTier,
    perGuestBudget,
    daysUntil,
    tasks,
    assumptions,
    strategySummary: `Decomposed ${eventInput.eventType} (${eventInput.guests} guests, ${eventInput.venueSetting}) into ${tasks.length} prioritized workstreams and dispatched execution blueprint to Workhorse.`,
    decisions,
    logs,
  };
}
