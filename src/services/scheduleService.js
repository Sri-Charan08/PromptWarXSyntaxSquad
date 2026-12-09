import {
  calculateDurationMinutes,
  minutesToTime,
  timeToMinutes,
} from '../utils/dateUtils.js';
import { getEventProfile, getGuestScaleTier } from './eventService.js';

function getStartBaseMinutes(timeSlot) {
  switch (timeSlot) {
    case 'morning':
      return 7 * 60; // 07:00 preparation start
    case 'afternoon':
      return 11 * 60; // 11:00 preparation start
    case 'evening':
    default:
      return 15 * 60; // 15:00 preparation start
  }
}

/**
 * Generates a deterministic, chronological, non-overlapping event schedule.
 */
export function generateEventSchedule(eventInput, mastermindTasks = []) {
  const profile = getEventProfile(eventInput.eventType);
  const scale = getGuestScaleTier(eventInput.guests);
  const totalProgramHours = Math.max(2, Math.min(14, Number(eventInput.preferredDurationHours) || 5));
  const totalProgramMinutes = totalProgramHours * 60;

  // Determine pre-event setup and cleanup buffers scaled to crowd and venue setting
  const outdoorBuffer = eventInput.venueSetting === 'outdoor' ? 30 : eventInput.venueSetting === 'hybrid' ? 15 : 0;
  const prepDuration = 30;
  const venueSetupDuration = Math.round((profile.baseSetupMinutes * scale.multiplier + outdoorBuffer) / 15) * 15;
  const equipmentTestingDuration = eventInput.guests >= 200 || eventInput.eventType === 'College Festival' || eventInput.eventType === 'Conference' ? 45 : 30;
  const cleanupDuration = Math.round((profile.baseCleanupMinutes * scale.multiplier) / 15) * 15;

  // Main event core allocations (from Guest arrival through Closing activities)
  const guestArrivalDuration = eventInput.guests >= 200 ? 45 : 30;
  const openingDuration = 30;
  const refreshmentDuration = totalProgramMinutes >= 300 ? 45 : 30;
  const closingDuration = 30;

  const fixedCoreMinutes =
    guestArrivalDuration + openingDuration + refreshmentDuration + closingDuration;
  const mainPoolMinutes = Math.max(90, totalProgramMinutes - fixedCoreMinutes);

  const activities = profile.mainActivities;
  const totalRatio = activities.reduce((acc, a) => acc + a.ratio, 0);

  let cursor = getStartBaseMinutes(eventInput.timeSlot);
  // Ensure the schedule fits within 23:45 of the event day
  const estimatedTotalSpan =
    prepDuration +
    venueSetupDuration +
    equipmentTestingDuration +
    guestArrivalDuration +
    openingDuration +
    mainPoolMinutes +
    refreshmentDuration +
    closingDuration +
    cleanupDuration;

  if (cursor + estimatedTotalSpan > 23 * 60 + 45) {
    cursor = Math.max(6 * 60, 23 * 60 + 45 - estimatedTotalSpan);
  }

  const findTaskName = (keyword, fallback) => {
    const found = mastermindTasks.find((t) =>
      t.category?.toLowerCase().includes(keyword) || t.name?.toLowerCase().includes(keyword)
    );
    return found ? found.name : fallback;
  };

  const items = [];
  const pushItem = (stage, title, durationMins, description, responsibleTask) => {
    const startMins = cursor;
    const endMins = cursor + durationMins;
    cursor = endMins;
    items.push({
      id: `sch-${items.length + 1}`,
      stage,
      activityName: title,
      startTime: minutesToTime(startMins),
      endTime: minutesToTime(endMins),
      durationMinutes: durationMins,
      description,
      responsibleTask,
      status: 'Scheduled',
    });
  };

  pushItem(
    'Preparation',
    'Coordinator Briefing & Materials Staging',
    prepDuration,
    `Team check-in, run-of-show distribution, and vendor arrival verification for ${eventInput.guests} guests.`,
    findTaskName('emergency', 'Coordinator & Logistics Briefing')
  );

  pushItem(
    'Venue Setup',
    `Venue Layout & ${eventInput.venueSetting === 'outdoor' ? 'Outdoor Shelter ' : ''}Decor Setup`,
    venueSetupDuration,
    `Seating arrangement, signage placement, stage styling, and registration desk setup.`,
    findTaskName('venue', 'Venue Preparation & Layout')
  );

  pushItem(
    'Equipment Testing',
    'Audio, Lighting & AV Systems Check',
    equipmentTestingDuration,
    `Soundcheck, microphone testing, projector/display calibration, and power backup verification.`,
    findTaskName('equipment', 'Equipment Preparation & Testing')
  );

  pushItem(
    'Guest Arrival',
    'Guest Check-In & Welcome Reception',
    guestArrivalDuration,
    `Welcome desk check-in, badge/pass verification, seating guidance, and welcome beverages.`,
    findTaskName('guest', 'Guest Management & Check-In')
  );

  pushItem(
    'Opening Ceremony',
    `Opening Remarks & ${eventInput.eventType} Kickoff`,
    openingDuration,
    `Host welcome note, schedule overview, safety announcements, and opening segment.`,
    findTaskName('venue', 'Program Opening Coordination')
  );

  // Interleave Refreshment Break between main activities cleanly
  activities.forEach((act, index) => {
    const mins = Math.max(
      20,
      Math.round(((act.ratio / totalRatio) * mainPoolMinutes) / 5) * 5
    );
    pushItem(
      'Main Activity',
      act.title,
      mins,
      act.desc,
      findTaskName('catering', `${eventInput.eventType} Program Execution`)
    );

    if (index === 0) {
      pushItem(
        'Refreshment Break',
        'Refreshments, Catering & Networking Break',
        refreshmentDuration,
        `Food & beverage service for ${eventInput.guests} guests with dietary labels and hydration stations.`,
        findTaskName('catering', 'Catering & Refreshment Service')
      );
    }
  });

  pushItem(
    'Closing Activities',
    'Closing Remarks, Gratitude & Guest Farewell',
    closingDuration,
    `Summary highlights, thank-you note, group photo wrap-up, and safe exit guidance.`,
    findTaskName('photo', 'Photography & Closing Wrap-Up')
  );

  pushItem(
    'Cleanup',
    'Venue Teardown, Equipment Pack-Up & Handover',
    cleanupDuration,
    `Pack rented AV gear, waste clearance, lost-and-found sweep, and venue inspection sign-off.`,
    findTaskName('venue', 'Post-Event Cleanup & Handover')
  );

  return items;
}

/**
 * Validates schedule chronology, overlaps, durations, and setup/cleanup sufficiency.
 */
export function detectScheduleConflicts(schedule = [], eventInput = {}) {
  const conflicts = [];
  if (!Array.isArray(schedule) || schedule.length === 0) {
    conflicts.push({
      id: 'sch-empty',
      type: 'MISSING_SCHEDULE',
      severity: 'HIGH',
      message: 'Event schedule is empty. At least preparation, main program, and cleanup are required.',
      affectedIds: [],
    });
    return conflicts;
  }

  const parsed = schedule.map((item, index) => {
    const start = timeToMinutes(item.startTime);
    const end = timeToMinutes(item.endTime);
    return { item, index, start, end };
  });

  // 1. Invalid time ranges
  for (const entry of parsed) {
    if (Number.isNaN(entry.start) || Number.isNaN(entry.end)) {
      conflicts.push({
        id: `sch-invalid-${entry.item.id}`,
        type: 'INVALID_TIME',
        severity: 'HIGH',
        message: `"${entry.item.activityName}" has an invalid start or end time format.`,
        affectedIds: [entry.item.id],
      });
    } else if (entry.end <= entry.start) {
      conflicts.push({
        id: `sch-range-${entry.item.id}`,
        type: 'INVALID_RANGE',
        severity: 'HIGH',
        message: `"${entry.item.activityName}" ends (${entry.item.endTime}) at or before it starts (${entry.item.startTime}).`,
        affectedIds: [entry.item.id],
      });
    }
  }

  // 2. Chronological order and pairwise overlaps
  for (let i = 0; i < parsed.length - 1; i++) {
    const cur = parsed[i];
    const next = parsed[i + 1];
    if (Number.isNaN(cur.start) || Number.isNaN(cur.end) || Number.isNaN(next.start) || Number.isNaN(next.end)) {
      continue;
    }

    if (next.start < cur.start) {
      conflicts.push({
        id: `sch-order-${cur.item.id}-${next.item.id}`,
        type: 'OUT_OF_ORDER',
        severity: 'HIGH',
        message: `"${next.item.activityName}" (${next.item.startTime}) starts earlier than previous item "${cur.item.activityName}" (${cur.item.startTime}).`,
        affectedIds: [cur.item.id, next.item.id],
      });
    } else if (cur.end > next.start) {
      const overlapMins = cur.end - next.start;
      conflicts.push({
        id: `sch-overlap-${cur.item.id}-${next.item.id}`,
        type: 'OVERLAP',
        severity: 'HIGH',
        message: `Time overlap of ${overlapMins} mins between "${cur.item.activityName}" (ends ${cur.item.endTime}) and "${next.item.activityName}" (starts ${next.item.startTime}).`,
        affectedIds: [cur.item.id, next.item.id],
        suggestedFix: `Shift "${next.item.activityName}" start to ${cur.item.endTime}.`,
      });
    }
  }

  // 3. Check sufficient preparation & setup time before Guest Arrival
  const arrivalEntry = parsed.find(
    (p) =>
      p.item.stage?.toLowerCase().includes('arrival') ||
      p.item.activityName?.toLowerCase().includes('arrival')
  );
  const firstEntry = parsed[0];
  if (arrivalEntry && firstEntry && !Number.isNaN(arrivalEntry.start) && !Number.isNaN(firstEntry.start)) {
    const prepWindow = arrivalEntry.start - firstEntry.start;
    const minRequiredPrep = (eventInput.guests || 0) >= 200 || eventInput.venueSetting === 'outdoor' ? 90 : 45;
    if (prepWindow < minRequiredPrep) {
      conflicts.push({
        id: 'sch-insufficient-prep',
        type: 'INSUFFICIENT_PREP',
        severity: 'MEDIUM',
        message: `Only ${Math.max(0, prepWindow)} mins allocated before guest arrival; at least ${minRequiredPrep} mins recommended for ${eventInput.guests || 'this'} guests (${eventInput.venueSetting || 'indoor'}).`,
        affectedIds: [firstEntry.item.id, arrivalEntry.item.id],
        suggestedFix: `Expand setup/equipment check window to ${minRequiredPrep}+ mins before guest arrival.`,
      });
    }
  }

  // 4. Check Cleanup block presence & duration
  const cleanupEntry = parsed.find(
    (p) =>
      p.item.stage?.toLowerCase().includes('cleanup') ||
      p.item.activityName?.toLowerCase().includes('cleanup')
  );
  if (!cleanupEntry) {
    conflicts.push({
      id: 'sch-missing-cleanup',
      type: 'MISSING_CLEANUP',
      severity: 'MEDIUM',
      message: 'No dedicated post-event cleanup & venue handover block found in schedule.',
      affectedIds: [],
      suggestedFix: 'Add a 45-60 minute Cleanup block at the end of the timeline.',
    });
  } else if (!Number.isNaN(cleanupEntry.start) && !Number.isNaN(cleanupEntry.end)) {
    const dur = cleanupEntry.end - cleanupEntry.start;
    if (dur < 30) {
      conflicts.push({
        id: 'sch-short-cleanup',
        type: 'INSUFFICIENT_CLEANUP',
        severity: 'LOW',
        message: `Cleanup window is only ${dur} mins; at least 30 mins is recommended for safe teardown.`,
        affectedIds: [cleanupEntry.item.id],
      });
    }
  }

  return conflicts;
}

/**
 * Automatically repairs overlapping, out-of-order, or invalid-duration schedule blocks.
 */
export function resolveScheduleConflicts(schedule = [], eventInput = {}) {
  if (!Array.isArray(schedule) || schedule.length === 0) {
    return generateEventSchedule(eventInput);
  }

  // Sort chronologically by valid startTime while preserving original order on ties
  const indexed = schedule.map((item, idx) => {
    const start = timeToMinutes(item.startTime);
    const end = timeToMinutes(item.endTime);
    const duration =
      !Number.isNaN(start) && !Number.isNaN(end) && end > start
        ? end - start
        : Math.max(15, Number(item.durationMinutes) || 30);
    return {
      ...item,
      originalIndex: idx,
      parsedStart: Number.isNaN(start) ? idx * 30 + 540 : start,
      safeDuration: duration,
    };
  });

  indexed.sort((a, b) => a.parsedStart - b.parsedStart || a.originalIndex - b.originalIndex);

  const repaired = [];
  let cursor = Math.max(360, indexed[0].parsedStart);

  for (const entry of indexed) {
    let start = Math.max(cursor, entry.parsedStart);
    let dur = entry.safeDuration;

    // Ensure prep/setup before Guest Arrival meets minimum requirement
    const isArrival =
      entry.stage?.toLowerCase().includes('arrival') ||
      entry.activityName?.toLowerCase().includes('arrival');
    if (isArrival && repaired.length > 0) {
      const firstStart = timeToMinutes(repaired[0].startTime);
      const minRequiredPrep = (eventInput.guests || 0) >= 200 || eventInput.venueSetting === 'outdoor' ? 90 : 45;
      if (start - firstStart < minRequiredPrep) {
        start = firstStart + minRequiredPrep;
      }
    }

    // Clamp to end of day
    if (start + dur > 23 * 60 + 55) {
      dur = Math.max(15, 23 * 60 + 55 - start);
    }

    const end = start + dur;
    cursor = end;
    repaired.push({
      id: entry.id,
      stage: entry.stage,
      activityName: entry.activityName,
      startTime: minutesToTime(start),
      endTime: minutesToTime(end),
      durationMinutes: calculateDurationMinutes(minutesToTime(start), minutesToTime(end)),
      description: entry.description,
      responsibleTask: entry.responsibleTask,
      status: entry.status || 'Scheduled',
    });
  }

  // Ensure Cleanup exists if missing
  const hasCleanup = repaired.some(
    (r) => r.stage?.toLowerCase().includes('cleanup') || r.activityName?.toLowerCase().includes('cleanup')
  );
  if (!hasCleanup && repaired.length > 0) {
    const lastEnd = timeToMinutes(repaired[repaired.length - 1].endTime);
    const cleanupStart = Math.min(23 * 60 + 10, lastEnd);
    const cleanupEnd = Math.min(23 * 60 + 55, cleanupStart + 45);
    repaired.push({
      id: `sch-cleanup-${repaired.length + 1}`,
      stage: 'Cleanup',
      activityName: 'Venue Teardown & Handover',
      startTime: minutesToTime(cleanupStart),
      endTime: minutesToTime(cleanupEnd),
      durationMinutes: cleanupEnd - cleanupStart,
      description: 'Equipment pack-up, waste clearance, and venue inspection.',
      responsibleTask: 'Post-Event Cleanup & Handover',
      status: 'Scheduled',
    });
  }

  return repaired;
}
