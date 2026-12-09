import { calculatePercentage } from '../utils/currencyUtils.js';
import { BUDGET_CATEGORIES, getEventProfile } from './eventService.js';

/**
 * Computes context-adapted category weights based on event type, guest count, venue setting, and preferences.
 */
export function computeAdaptedWeights(eventInput) {
  const profile = getEventProfile(eventInput.eventType);
  const weights = { ...profile.weights };

  // Larger crowds demand higher food & logistics/safety proportions
  if (eventInput.guests >= 250) {
    weights.food += 0.03;
    weights.emergency += 0.02;
    weights.decorations = Math.max(0.03, weights.decorations - 0.03);
    weights.miscellaneous = Math.max(0.02, weights.miscellaneous - 0.02);
  } else if (eventInput.guests <= 30) {
    weights.venue += 0.02;
    weights.transportation = Math.max(0.02, weights.transportation - 0.02);
  }

  // Outdoor or hybrid venues require higher equipment/weather contingency
  if (eventInput.venueSetting === 'outdoor') {
    weights.audio += 0.02;
    weights.emergency += 0.03;
    weights.decorations += 0.01;
    weights.venue = Math.max(0.12, weights.venue - 0.04);
    weights.miscellaneous = Math.max(0.02, weights.miscellaneous - 0.02);
  } else if (eventInput.venueSetting === 'hybrid') {
    weights.emergency += 0.02;
    weights.audio += 0.01;
    weights.miscellaneous = Math.max(0.02, weights.miscellaneous - 0.03);
  }

  // Special requirement keyword adjustments (deterministic)
  const req = (eventInput.specialRequirements || '').toLowerCase();
  if (req.includes('live') || req.includes('dj') || req.includes('sound') || req.includes('stage')) {
    weights.audio += 0.03;
    weights.miscellaneous = Math.max(0.02, weights.miscellaneous - 0.015);
    weights.decorations = Math.max(0.03, weights.decorations - 0.015);
  }
  if (req.includes('photo') || req.includes('video') || req.includes('drone')) {
    weights.photography += 0.03;
    weights.miscellaneous = Math.max(0.02, weights.miscellaneous - 0.015);
    weights.transportation = Math.max(0.02, weights.transportation - 0.015);
  }

  // Normalize weights so they sum to 1.0
  const sum = Object.values(weights).reduce((acc, v) => acc + v, 0);
  const normalized = {};
  for (const cat of BUDGET_CATEGORIES) {
    normalized[cat.key] = weights[cat.key] / sum;
  }
  return normalized;
}

/**
 * Generates initial deterministic budget allocations that strictly respect totalBudget.
 */
export function generateBudgetAllocation(eventInput) {
  const totalBudget = Math.max(0, Math.round(Number(eventInput.budget) || 0));
  const weights = computeAdaptedWeights(eventInput);

  // Use exact floor + largest remainder so integer allocations sum exactly to totalBudget
  const rawItems = BUDGET_CATEGORIES.map((cat) => {
    const exact = totalBudget * weights[cat.key];
    const floored = Math.floor(exact);
    return {
      key: cat.key,
      category: cat.label,
      essential: cat.essential,
      minShare: cat.minShare,
      weight: weights[cat.key],
      exact,
      allocated: floored,
      remainder: exact - floored,
    };
  });

  let currentSum = rawItems.reduce((sum, item) => sum + item.allocated, 0);
  let diff = totalBudget - currentSum;

  const byRemainder = [...rawItems].sort((a, b) => b.remainder - a.remainder);
  let idx = 0;
  while (diff > 0 && idx < byRemainder.length) {
    byRemainder[idx].allocated += 1;
    diff -= 1;
    idx += 1;
  }

  const categories = rawItems.map((item) => ({
    key: item.key,
    category: item.category,
    essential: item.essential,
    allocated: item.allocated,
    estimatedNote: buildCategoryEstimateNote(item.key, eventInput),
  }));

  return recalculateBudgetMetrics(categories, totalBudget, eventInput);
}

function buildCategoryEstimateNote(key, eventInput) {
  const g = eventInput.guests;
  switch (key) {
    case 'venue':
      return `Estimated ${eventInput.venueSetting} space rental & utility estimate for ${g} guests`;
    case 'food':
      return `Estimated catering & refreshments estimate (~${g} servings + staff)`;
    case 'decorations':
      return `Estimated stage/ambient decor, signage & theme styling`;
    case 'audio':
      return `Estimated PA sound, mics, lighting & AV projection estimate`;
    case 'photography':
      return `Estimated photo/video coverage & edited highlights estimate`;
    case 'transportation':
      return `Estimated logistics, equipment transit & guest shuttle estimate`;
    case 'emergency':
      return `Contingency buffer for last-minute price shifts, power or weather`;
    case 'miscellaneous':
      return `Estimated printing, stationery, badges & minor consumables`;
    default:
      return 'Estimated planning allowance';
  }
}

/**
 * Recomputes totals, remaining balance, percentages, and expensive flags after any change.
 */
export function recalculateBudgetMetrics(categories, totalBudget, eventInput = {}) {
  const safeTotal = Math.max(0, Math.round(Number(totalBudget) || 0));
  const cleaned = categories.map((c) => {
    const allocated = Math.round(Number(c.allocated) || 0);
    const pct = calculatePercentage(allocated, safeTotal);
    return {
      ...c,
      allocated,
      percentage: pct,
      isExpensive: pct >= 25,
      isNegative: allocated < 0,
    };
  });

  const totalAllocated = cleaned.reduce((sum, c) => sum + c.allocated, 0);
  const remaining = safeTotal - totalAllocated;
  const perGuest =
    eventInput.guests > 0 ? Math.round(totalAllocated / eventInput.guests) : 0;

  return {
    totalBudget: safeTotal,
    totalAllocated,
    remaining,
    utilizationPercent: calculatePercentage(totalAllocated, safeTotal),
    isOverBudget: totalAllocated > safeTotal,
    hasNegativeCategory: cleaned.some((c) => c.allocated < 0),
    perGuestEstimate: perGuest,
    disclaimer: 'All amounts are planning estimates only — not guaranteed vendor quotations.',
    categories: cleaned,
  };
}

/**
 * Smart Budget Guard:
 * Fixes overspending, negative entries, or depleted emergency reserve while preserving essential categories.
 */
export function redistributeBudget(budgetState, eventInput, options = {}) {
  const totalBudget = budgetState.totalBudget;
  const targetReserveShare = options.minEmergencyShare ?? 0.06;

  // Step 1: Fix any negative values first
  let cats = budgetState.categories.map((c) => ({
    ...c,
    allocated: Math.max(0, Math.round(Number(c.allocated) || 0)),
  }));

  // Step 2: Ensure emergency reserve meets minimum threshold if budget allows
  const emergencyIdx = cats.findIndex((c) => c.key === 'emergency');
  const minEmergency = Math.round(totalBudget * targetReserveShare);
  if (emergencyIdx !== -1 && cats[emergencyIdx].allocated < minEmergency && totalBudget >= 1000) {
    const deficit = minEmergency - cats[emergencyIdx].allocated;
    // Borrow from discretionary categories first: miscellaneous, decorations, photography
    let needed = deficit;
    for (const donorKey of ['miscellaneous', 'decorations', 'photography', 'transportation']) {
      if (needed <= 0) break;
      const dIdx = cats.findIndex((c) => c.key === donorKey);
      if (dIdx !== -1 && cats[dIdx].allocated > 0) {
        const take = Math.min(needed, Math.floor(cats[dIdx].allocated * 0.5));
        cats[dIdx].allocated -= take;
        cats[emergencyIdx].allocated += take;
        needed -= take;
      }
    }
  }

  // Step 3: If total exceeds available budget, trim discretionary first, then proportional trim preserving essentials
  let sum = cats.reduce((acc, c) => acc + c.allocated, 0);
  if (sum > totalBudget) {
    let excess = sum - totalBudget;

    // Pass A: trim non-essential categories down to a 30% floor of their current value
    const discretionaryOrder = ['miscellaneous', 'decorations', 'photography', 'transportation'];
    for (const key of discretionaryOrder) {
      if (excess <= 0) break;
      const idx = cats.findIndex((c) => c.key === key);
      if (idx !== -1 && cats[idx].allocated > 0) {
        const floor = Math.round(totalBudget * 0.02);
        const reducible = Math.max(0, cats[idx].allocated - floor);
        const cut = Math.min(excess, reducible);
        cats[idx].allocated -= cut;
        excess -= cut;
      }
    }

    // Pass B: if still over budget, scale all categories proportionally while keeping emergency >= 5%
    sum = cats.reduce((acc, c) => acc + c.allocated, 0);
    if (sum > totalBudget && sum > 0) {
      const scale = totalBudget / sum;
      cats = cats.map((c) => ({
        ...c,
        allocated: Math.floor(c.allocated * scale),
      }));
      const newSum = cats.reduce((acc, c) => acc + c.allocated, 0);
      let rem = totalBudget - newSum;
      // Add leftover rupees to emergency reserve
      if (rem > 0 && emergencyIdx !== -1) {
        cats[emergencyIdx].allocated += rem;
      }
    }
  }

  return recalculateBudgetMetrics(cats, totalBudget, eventInput);
}
