/**
 * Event Context Engine & Domain Profiles.
 * Provides deterministic, context-aware parameters for each event type and guest scale.
 * All financial benchmarks are planning estimates, not vendor quotations.
 */

export const BUDGET_CATEGORIES = [
  { key: 'venue', label: 'Venue', essential: true, minShare: 0.12 },
  { key: 'food', label: 'Food & Refreshments', essential: true, minShare: 0.18 },
  { key: 'decorations', label: 'Decorations', essential: false, minShare: 0.04 },
  { key: 'audio', label: 'Audio & Equipment', essential: true, minShare: 0.06 },
  { key: 'photography', label: 'Photography', essential: false, minShare: 0.03 },
  { key: 'transportation', label: 'Transportation', essential: false, minShare: 0.03 },
  { key: 'emergency', label: 'Emergency Reserve', essential: true, minShare: 0.06 },
  { key: 'miscellaneous', label: 'Miscellaneous', essential: false, minShare: 0.03 },
];

export const EVENT_PROFILES = {
  'Birthday Party': {
    minPerGuestINR: 350,
    idealPerGuestINR: 850,
    baseSetupMinutes: 60,
    baseCleanupMinutes: 45,
    weights: {
      venue: 0.22,
      food: 0.34,
      decorations: 0.14,
      audio: 0.08,
      photography: 0.08,
      transportation: 0.03,
      emergency: 0.07,
      miscellaneous: 0.04,
    },
    mainActivities: [
      { title: 'Interactive Party Games & Icebreakers', ratio: 0.28, desc: 'Host-led games, music trivia, and group engagement activities.' },
      { title: 'Cake Cutting & Milestone Toast', ratio: 0.14, desc: 'Main celebration moment, candle lighting, wishes, and group photos.' },
      { title: 'Music, Dance & Socializing', ratio: 0.24, desc: 'Curated playlist or DJ session with open floor mingling.' },
    ],
    specialTasks: [
      { name: 'Order & Confirm Custom Celebration Cake', category: 'Food & Refreshments', priority: 'HIGH', daysBefore: 3, desc: 'Finalize cake flavor, dietary tags, candles, and delivery time.' },
      { name: 'Curate Birthday Playlist & Party Games Kit', category: 'Equipment', priority: 'MEDIUM', daysBefore: 4, desc: 'Prepare speaker playlist, trivia props, and small prize giveaways.' },
    ],
  },
  'College Festival': {
    minPerGuestINR: 200,
    idealPerGuestINR: 550,
    baseSetupMinutes: 120,
    baseCleanupMinutes: 75,
    weights: {
      venue: 0.18,
      food: 0.20,
      decorations: 0.10,
      audio: 0.22,
      photography: 0.06,
      transportation: 0.07,
      emergency: 0.10,
      miscellaneous: 0.07,
    },
    mainActivities: [
      { title: 'Campus Competitions & Stage Showcases', ratio: 0.34, desc: 'Student performances, technical/cultural rounds, and judged showcases.' },
      { title: 'Headliner Performance & Crowd Engagement', ratio: 0.22, desc: 'Main stage headline act, crowd interaction, and live AV production.' },
      { title: 'Awards, Felicitation & Sponsors Mention', ratio: 0.10, desc: 'Winner announcements, trophy/certificate distribution, and vote of thanks.' },
    ],
    specialTasks: [
      { name: 'Obtain Campus Security & Sound NOC Permits', category: 'Emergency', priority: 'HIGH', daysBefore: 10, desc: 'Secure administrative clearance, crowd barricading plan, and decibel limits.' },
      { name: 'Coordinate Volunteer Roster & Registration Desk', category: 'Guest Management', priority: 'HIGH', daysBefore: 5, desc: 'Assign entry check-in shifts, backstage runners, and crowd marshals.' },
      { name: 'Stage Rigging, PA System & Backup Generator Check', category: 'Equipment', priority: 'HIGH', daysBefore: 2, desc: 'Verify wireless mics, mixer channels, stage lighting, and power backup.' },
    ],
  },
  Workshop: {
    minPerGuestINR: 280,
    idealPerGuestINR: 700,
    baseSetupMinutes: 60,
    baseCleanupMinutes: 45,
    weights: {
      venue: 0.24,
      food: 0.24,
      decorations: 0.05,
      audio: 0.20,
      photography: 0.06,
      transportation: 0.05,
      emergency: 0.08,
      miscellaneous: 0.08,
    },
    mainActivities: [
      { title: 'Session 1: Core Concepts & Live Demo', ratio: 0.26, desc: 'Instructor-led walkthrough with slide deck and Q&A checkpoints.' },
      { title: 'Session 2: Hands-on Practical Lab', ratio: 0.30, desc: 'Guided participant exercises, mentor troubleshooting, and team breakout.' },
      { title: 'Project Showcase & Certificate Distribution', ratio: 0.12, desc: 'Participant demos, feedback wrap-up, and completion certificates.' },
    ],
    specialTasks: [
      { name: 'Prepare Workshop Kits, Printed Handouts & Wi-Fi Credentials', category: 'Equipment', priority: 'HIGH', daysBefore: 3, desc: 'Test projector HDMI/USB-C adapters, power strips, and guest Wi-Fi bandwidth.' },
      { name: 'Confirm Facilitator Deck & Lab Prerequisites', category: 'Venue', priority: 'HIGH', daysBefore: 4, desc: 'Send pre-event setup guide to attendees and confirm trainer arrival.' },
    ],
  },
  Wedding: {
    minPerGuestINR: 900,
    idealPerGuestINR: 2200,
    baseSetupMinutes: 150,
    baseCleanupMinutes: 90,
    weights: {
      venue: 0.26,
      food: 0.32,
      decorations: 0.16,
      audio: 0.06,
      photography: 0.09,
      transportation: 0.04,
      emergency: 0.05,
      miscellaneous: 0.02,
    },
    mainActivities: [
      { title: 'Ceremonial Rituals & Procession', ratio: 0.30, desc: 'Main wedding rituals, stage seating, and family ceremonial moments.' },
      { title: 'Couple Portraits & Family Group Photos', ratio: 0.14, desc: 'Structured photo sessions with immediate family and key guests.' },
      { title: 'Grand Banquet & Cultural Reception', ratio: 0.24, desc: 'Full-course dining service, music, and guest hospitality.' },
    ],
    specialTasks: [
      { name: 'Finalize Seating Chart & VIP Family Hospitality Desk', category: 'Guest Management', priority: 'HIGH', daysBefore: 7, desc: 'Assign elders/VIP seating, welcome kits, and dedicated family coordinator.' },
      { name: 'Confirm Floral Decor, Mandap/Stage & Lighting Layout', category: 'Decoration', priority: 'HIGH', daysBefore: 5, desc: 'Lock stage dimensions, floral mockups, and aisle lighting schedule.' },
      { name: 'Coordinate Guest Shuttle & Valet Parking Logistics', category: 'Transportation', priority: 'MEDIUM', daysBefore: 4, desc: 'Map parking capacity and shuttle pickup timings for outstation guests.' },
    ],
  },
  Conference: {
    minPerGuestINR: 500,
    idealPerGuestINR: 1300,
    baseSetupMinutes: 90,
    baseCleanupMinutes: 60,
    weights: {
      venue: 0.26,
      food: 0.25,
      decorations: 0.06,
      audio: 0.18,
      photography: 0.07,
      transportation: 0.05,
      emergency: 0.08,
      miscellaneous: 0.05,
    },
    mainActivities: [
      { title: 'Keynote Address & Industry Panel', ratio: 0.28, desc: 'Main stage keynote presentation followed by moderated panel discussion.' },
      { title: 'Parallel Tracks & Breakout Roundtable', ratio: 0.26, desc: 'Focused topic tracks, speaker Q&A, and interactive audience polling.' },
      { title: 'Networking Mixer & Closing Summary', ratio: 0.14, desc: 'Structured networking session, sponsor booths, and closing remarks.' },
    ],
    specialTasks: [
      { name: 'Test Speaker Slide Clickers, Lapel Mics & Livestream Feed', category: 'Equipment', priority: 'HIGH', daysBefore: 2, desc: 'Run full AV rehearsal with stage countdown timer and backup laptop.' },
      { name: 'Print Delegate Badges, Lanyards & Agenda Booklets', category: 'Guest Management', priority: 'HIGH', daysBefore: 4, desc: 'Organize alphabetical check-in counters and speaker green-room schedule.' },
    ],
  },
  'Corporate Event': {
    minPerGuestINR: 550,
    idealPerGuestINR: 1400,
    baseSetupMinutes: 90,
    baseCleanupMinutes: 60,
    weights: {
      venue: 0.25,
      food: 0.29,
      decorations: 0.09,
      audio: 0.14,
      photography: 0.07,
      transportation: 0.05,
      emergency: 0.07,
      miscellaneous: 0.04,
    },
    mainActivities: [
      { title: 'Leadership Address & Annual Highlights', ratio: 0.22, desc: 'Executive keynote, milestone review, and strategic announcements.' },
      { title: 'Team Recognition & Interactive Engagement', ratio: 0.24, desc: 'Employee awards, team activities, and collaborative highlights.' },
      { title: 'Gala Dinner & Executive Networking', ratio: 0.22, desc: 'Curated dinner service, ambient music, and cross-team mingling.' },
    ],
    specialTasks: [
      { name: 'Approve Branded Stage Backdrop & Signage Assets', category: 'Decoration', priority: 'MEDIUM', daysBefore: 5, desc: 'Confirm brand guidelines, podium banner, and welcome standees.' },
      { name: 'Verify Dietary Preferences & VIP Guest List', category: 'Catering', priority: 'HIGH', daysBefore: 4, desc: 'Ensure veg/non-veg/allergen labels and reserved executive tables.' },
    ],
  },
  'Cultural Event': {
    minPerGuestINR: 250,
    idealPerGuestINR: 650,
    baseSetupMinutes: 105,
    baseCleanupMinutes: 60,
    weights: {
      venue: 0.21,
      food: 0.24,
      decorations: 0.15,
      audio: 0.17,
      photography: 0.07,
      transportation: 0.05,
      emergency: 0.07,
      miscellaneous: 0.04,
    },
    mainActivities: [
      { title: 'Traditional Welcome & Cultural Showcase Part 1', ratio: 0.28, desc: 'Opening lamp-lighting/invocation followed by ensemble performances.' },
      { title: 'Feature Performances & Community Art Segment', ratio: 0.28, desc: 'Primary music/dance acts with stage cues and lighting transitions.' },
      { title: 'Performer Felicitation & Finale', ratio: 0.12, desc: 'Honoring artists, group finale, and closing cultural note.' },
    ],
    specialTasks: [
      { name: 'Coordinate Green Room, Costume Storage & Stage Cue Sheet', category: 'Venue', priority: 'HIGH', daysBefore: 3, desc: 'Prepare performer holding area, mirrors, water stations, and MC script.' },
      { name: 'Test Acoustic Soundcheck & Stage Lighting Presets', category: 'Equipment', priority: 'HIGH', daysBefore: 1, desc: 'Balance vocal/instrument channels and mark stage entry positions.' },
    ],
  },
  'Custom Event': {
    minPerGuestINR: 300,
    idealPerGuestINR: 750,
    baseSetupMinutes: 75,
    baseCleanupMinutes: 45,
    weights: {
      venue: 0.24,
      food: 0.27,
      decorations: 0.11,
      audio: 0.12,
      photography: 0.07,
      transportation: 0.05,
      emergency: 0.08,
      miscellaneous: 0.06,
    },
    mainActivities: [
      { title: 'Core Program Session 1', ratio: 0.28, desc: 'Primary scheduled activity aligned with event objective.' },
      { title: 'Interactive Engagement & Feature Segment', ratio: 0.26, desc: 'Group interaction, spotlight presentation, or community session.' },
      { title: 'Wrap-up & Open Networking', ratio: 0.14, desc: 'Summary highlights, feedback collection, and informal mingling.' },
    ],
    specialTasks: [
      { name: 'Confirm Custom Event Run-of-Show with Coordinators', category: 'Venue', priority: 'HIGH', daysBefore: 3, desc: 'Review special requirements and assign point-of-contact roles.' },
    ],
  },
};

export function getEventProfile(eventType) {
  return EVENT_PROFILES[eventType] || EVENT_PROFILES['Custom Event'];
}

export function getGuestScaleTier(guests) {
  if (guests <= 50) return { tier: 'Intimate', code: 'SMALL', multiplier: 1.0 };
  if (guests <= 150) return { tier: 'Mid-Scale', code: 'MEDIUM', multiplier: 1.15 };
  if (guests <= 400) return { tier: 'Large-Scale', code: 'LARGE', multiplier: 1.3 };
  return { tier: 'Mega Crowd', code: 'MEGA', multiplier: 1.5 };
}

/**
 * Generates transparent planning assumptions when exact vendor/venue data is not in user input.
 */
export function buildPlanningAssumptions(eventInput, profile, scaleTier) {
  const perGuestBudget = eventInput.guests > 0 ? Math.round(eventInput.budget / eventInput.guests) : 0;
  const venueLabel =
    eventInput.venueSetting === 'outdoor'
      ? 'Outdoor venue (weather cover & portable power assumed)'
      : eventInput.venueSetting === 'hybrid'
        ? 'Hybrid indoor/outdoor layout (dual zone setup assumed)'
        : 'Indoor venue (standard AC/lighting & acoustic enclosure assumed)';

  const assumptions = [
    `All financial figures are deterministic planning estimates in INR, not confirmed vendor quotations.`,
    `No venue or service provider is booked or confirmed by TriPlan AI; manual vendor verification is required.`,
    `Scale tier classified as ${scaleTier.tier} (${eventInput.guests} guests; ~₹${perGuestBudget.toLocaleString('en-IN')} per guest total budget).`,
    venueLabel,
    `Scheduled in ${eventInput.timeSlot} window for ~${eventInput.preferredDurationHours} hours total program span.`,
  ];

  if (eventInput.specialRequirements) {
    assumptions.push(`Special requirements factored into task & resource allocation: "${eventInput.specialRequirements}".`);
  }

  return assumptions;
}
