import { isPastDate, isValidISODate } from './dateUtils.js';

export const EVENT_TYPES = [
  'Birthday Party',
  'College Festival',
  'Workshop',
  'Wedding',
  'Conference',
  'Corporate Event',
  'Cultural Event',
  'Custom Event',
];

export const VENUE_SETTINGS = ['indoor', 'outdoor', 'hybrid'];
export const TIME_SLOTS = ['morning', 'afternoon', 'evening'];

export const MAX_GUEST_LIMIT = 25000;
export const MIN_RECOMMENDED_BUDGET = 1000;

/**
 * Validates raw user event form input and returns structured errors and normalized values.
 */
export function validateEventInput(rawInput = {}) {
  const errors = {};
  const warnings = [];

  const eventType = EVENT_TYPES.includes(rawInput.eventType)
    ? rawInput.eventType
    : '';
  if (!eventType) {
    errors.eventType = 'Please select a valid event type.';
  }

  const eventDate = typeof rawInput.eventDate === 'string' ? rawInput.eventDate.trim() : '';
  if (!eventDate) {
    errors.eventDate = 'Event date is required.';
  } else if (!isValidISODate(eventDate)) {
    errors.eventDate = 'Please enter a valid calendar date.';
  } else if (isPastDate(eventDate)) {
    errors.eventDate = 'Event date cannot be in the past. Please choose today or a future date.';
  }

  const parsedBudget = Number(rawInput.budget);
  if (rawInput.budget === '' || rawInput.budget === null || rawInput.budget === undefined) {
    errors.budget = 'Total budget is required.';
  } else if (!Number.isFinite(parsedBudget)) {
    errors.budget = 'Budget must be a valid number.';
  } else if (parsedBudget <= 0) {
    errors.budget = 'Budget must be greater than ₹0.';
  } else if (parsedBudget < MIN_RECOMMENDED_BUDGET) {
    warnings.push(
      `Budget ₹${Math.round(parsedBudget)} is extremely tight; Devil's Advocate will flag viability risks.`
    );
  }

  const rawGuests = rawInput.guests;
  const parsedGuests = Number(rawGuests);
  if (rawGuests === '' || rawGuests === null || rawGuests === undefined) {
    errors.guests = 'Number of guests is required.';
  } else if (!Number.isFinite(parsedGuests) || !Number.isInteger(parsedGuests)) {
    errors.guests = 'Number of guests must be a whole number.';
  } else if (parsedGuests <= 0) {
    errors.guests = 'Number of guests must be at least 1.';
  } else if (parsedGuests > MAX_GUEST_LIMIT) {
    errors.guests = `Guest count above ${MAX_GUEST_LIMIT.toLocaleString('en-IN')} exceeds single-venue planner limits.`;
  }

  const venueSetting = VENUE_SETTINGS.includes(rawInput.venueSetting)
    ? rawInput.venueSetting
    : 'indoor';

  const timeSlot = TIME_SLOTS.includes(rawInput.timeSlot)
    ? rawInput.timeSlot
    : 'evening';

  const durationNum = Number(rawInput.preferredDurationHours);
  const preferredDurationHours =
    Number.isFinite(durationNum) && durationNum >= 2 && durationNum <= 14
      ? Math.round(durationNum)
      : getDefaultDurationHours(eventType);

  const customName =
    typeof rawInput.eventName === 'string' ? rawInput.eventName.trim().slice(0, 80) : '';
  const eventName = customName || `${eventType || 'Custom Event'} Plan`;

  const specialRequirements =
    typeof rawInput.specialRequirements === 'string'
      ? rawInput.specialRequirements.trim().slice(0, 400)
      : '';

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings,
    normalized: {
      eventName,
      eventType: eventType || 'Custom Event',
      eventDate,
      budget: Number.isFinite(parsedBudget) ? Math.round(parsedBudget) : 0,
      guests: Number.isFinite(parsedGuests) ? Math.round(parsedGuests) : 0,
      venueSetting,
      timeSlot,
      preferredDurationHours,
      specialRequirements,
    },
  };
}

export function getDefaultDurationHours(eventType) {
  switch (eventType) {
    case 'College Festival':
      return 9;
    case 'Wedding':
      return 8;
    case 'Conference':
      return 7;
    case 'Cultural Event':
      return 6;
    case 'Workshop':
      return 5;
    case 'Corporate Event':
      return 5;
    case 'Birthday Party':
      return 4;
    default:
      return 5;
  }
}
