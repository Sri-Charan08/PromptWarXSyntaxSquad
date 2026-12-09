/**
 * LocalStorage persistence service for saving and restoring TriPlan AI event plans.
 */

const PLANS_KEY = 'triplan_ai_saved_plans_v1';
const ACTIVE_PLAN_ID_KEY = 'triplan_ai_active_plan_id_v1';

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadSavedPlans() {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePlan(plan) {
  const storage = getStorage();
  if (!storage || !plan || !plan.id) return false;
  try {
    const existing = loadSavedPlans();
    const index = existing.findIndex((p) => p.id === plan.id);
    const updatedPlan = {
      ...plan,
      updatedAt: new Date().toISOString(),
    };
    if (index >= 0) {
      existing[index] = updatedPlan;
    } else {
      existing.unshift(updatedPlan);
    }
    // Keep up to 12 most recent plans to stay lightweight in LocalStorage
    const trimmed = existing.slice(0, 12);
    storage.setItem(PLANS_KEY, JSON.stringify(trimmed));
    storage.setItem(ACTIVE_PLAN_ID_KEY, plan.id);
    return true;
  } catch {
    return false;
  }
}

export function loadActivePlan() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const plans = loadSavedPlans();
    if (plans.length === 0) return null;
    const activeId = storage.getItem(ACTIVE_PLAN_ID_KEY);
    if (activeId) {
      const match = plans.find((p) => p.id === activeId);
      if (match) return match;
    }
    return plans[0];
  } catch {
    return null;
  }
}

export function setActivePlanId(planId) {
  const storage = getStorage();
  if (!storage || !planId) return;
  try {
    storage.setItem(ACTIVE_PLAN_ID_KEY, planId);
  } catch {
    // ignore storage quota issues
  }
}

export function deleteSavedPlan(planId) {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const remaining = loadSavedPlans().filter((p) => p.id !== planId);
    storage.setItem(PLANS_KEY, JSON.stringify(remaining));
    const activeId = storage.getItem(ACTIVE_PLAN_ID_KEY);
    if (activeId === planId) {
      if (remaining[0]) {
        storage.setItem(ACTIVE_PLAN_ID_KEY, remaining[0].id);
      } else {
        storage.removeItem(ACTIVE_PLAN_ID_KEY);
      }
    }
    return remaining;
  } catch {
    return [];
  }
}
