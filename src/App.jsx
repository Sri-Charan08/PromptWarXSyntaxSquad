import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import {
  autoFixCurrentPlan,
  orchestrateEventPlan,
  revalidateManualPlan,
} from './agents/agentOrchestrator.js';
import {
  deleteSavedPlan,
  loadActivePlan,
  loadSavedPlans,
  savePlan,
  setActivePlanId,
} from './services/storageService.js';

export default function App() {
  const [savedPlans, setSavedPlans] = useState(() => loadSavedPlans());
  const [activePlan, setActivePlan] = useState(() => loadActivePlan());
  const [currentView, setCurrentView] = useState(() =>
    loadActivePlan() ? 'dashboard' : 'home'
  );
  const [activeTab, setActiveTab] = useState('overview');
  const [errorBanner, setErrorBanner] = useState('');

  useEffect(() => {
    if (activePlan) {
      savePlan(activePlan);
      setSavedPlans(loadSavedPlans());
    }
  }, [activePlan]);

  const handleGeneratePlan = (normalizedInput, existingPlanId = null) => {
    try {
      setErrorBanner('');
      const generated = orchestrateEventPlan(normalizedInput, {
        planId: existingPlanId || undefined,
      });
      savePlan(generated);
      setActivePlan(generated);
      setSavedPlans(loadSavedPlans());
      setActiveTab('overview');
      setCurrentView('dashboard');
    } catch (err) {
      setErrorBanner(err.message || 'Failed to generate event plan.');
    }
  };

  const handleSelectSavedPlan = (planId) => {
    const found = savedPlans.find((p) => p.id === planId);
    if (found) {
      setActivePlanId(found.id);
      setActivePlan(found);
      setActiveTab('overview');
      setCurrentView('dashboard');
    }
  };

  const handleDeletePlan = (planId) => {
    const remaining = deleteSavedPlan(planId);
    setSavedPlans(remaining);
    if (activePlan?.id === planId) {
      setActivePlan(remaining[0] || null);
      if (!remaining[0]) {
        setCurrentView('home');
      }
    }
  };

  const handleUpdateSchedule = (newSchedule, actionLabel) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, schedule: newSchedule };
      return revalidateManualPlan(updated, actionLabel || 'Schedule');
    });
  };

  const handleUpdateBudget = (newBudget, actionLabel) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, budget: newBudget };
      return revalidateManualPlan(updated, actionLabel || 'Budget');
    });
  };

  const handleUpdateChecklist = (newChecklist, actionLabel) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, checklist: newChecklist };
      return revalidateManualPlan(updated, actionLabel || 'Checklist');
    });
  };

  const handleAutoFix = () => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      return autoFixCurrentPlan(prev);
    });
  };

  return (
    <div className="min-h-screen text-slate-100">
      <Navbar
        currentView={currentView}
        onNavigateHome={() => setCurrentView('home')}
        activePlan={activePlan}
        savedPlans={savedPlans}
        onSelectSavedPlan={handleSelectSavedPlan}
        onNewPlan={() => {
          setCurrentView('home');
          setTimeout(() => {
            const el = document.getElementById('event-builder-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 60);
        }}
      />

      {errorBanner && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {errorBanner}
          </div>
        </div>
      )}

      {currentView === 'home' || !activePlan ? (
        <Home
          onGeneratePlan={(input) => handleGeneratePlan(input)}
          savedPlans={savedPlans}
          onOpenPlan={handleSelectSavedPlan}
          onDeletePlan={handleDeletePlan}
        />
      ) : (
        <Dashboard
          plan={activePlan}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onUpdateSchedule={handleUpdateSchedule}
          onUpdateBudget={handleUpdateBudget}
          onUpdateChecklist={handleUpdateChecklist}
          onAutoFix={handleAutoFix}
          onRegeneratePlan={handleGeneratePlan}
        />
      )}
    </div>
  );
}
