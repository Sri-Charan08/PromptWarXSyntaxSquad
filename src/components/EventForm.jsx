import React, { useState } from 'react';
import {
  Calendar,
  Users,
  IndianRupee,
  Sparkles,
  AlertCircle,
  Clock,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import {
  EVENT_TYPES,
  getDefaultDurationHours,
  validateEventInput,
} from '../utils/validators.js';
import { formatDisplayDate, getTodayISO } from '../utils/dateUtils.js';
import { formatINR } from '../utils/currencyUtils.js';

function getFutureDateISO(daysAhead) {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysAhead);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const QUICK_PRESETS = [
  {
    label: 'Birthday Party (50 guests)',
    data: {
      eventName: '21st Milestone Birthday Bash',
      eventType: 'Birthday Party',
      eventDate: getFutureDateISO(14),
      budget: '45000',
      guests: '50',
      venueSetting: 'indoor',
      timeSlot: 'evening',
      preferredDurationHours: 4,
      specialRequirements: 'Photo booth corner and custom acoustic playlist',
    },
  },
  {
    label: 'College Festival (500 guests)',
    data: {
      eventName: 'TechnoCultural Annual Fest',
      eventType: 'College Festival',
      eventDate: getFutureDateISO(21),
      budget: '350000',
      guests: '500',
      venueSetting: 'outdoor',
      timeSlot: 'morning',
      preferredDurationHours: 9,
      specialRequirements: 'Main stage live band sound system and food stalls',
    },
  },
  {
    label: 'Tech Workshop (100 guests)',
    data: {
      eventName: 'Full-Stack AI Hands-On Bootcamp',
      eventType: 'Workshop',
      eventDate: getFutureDateISO(10),
      budget: '85000',
      guests: '100',
      venueSetting: 'indoor',
      timeSlot: 'morning',
      preferredDurationHours: 6,
      specialRequirements: 'High-speed Wi-Fi, power strips per table, projector',
    },
  },
];

export default function EventForm({ initialValues, onGenerate, isSubmitting = false }) {
  const [formData, setFormData] = useState(
    initialValues || {
      eventName: '',
      eventType: 'College Festival',
      eventDate: getFutureDateISO(14),
      budget: '150000',
      guests: '200',
      venueSetting: 'indoor',
      timeSlot: 'evening',
      preferredDurationHours: 9,
      specialRequirements: '',
    }
  );
  const [errors, setErrors] = useState({});
  const [warnings, setWarnings] = useState([]);

  const todayISO = getTodayISO();

  const updateField = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'eventType') {
        next.preferredDurationHours = getDefaultDurationHours(value);
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateEventInput(formData);
    setErrors(validation.errors);
    setWarnings(validation.warnings);

    if (!validation.isValid) return;
    onGenerate(validation.normalized);
  };

  const applyPreset = (preset) => {
    setFormData(preset.data);
    setErrors({});
    setWarnings([]);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card rounded-3xl p-5 sm:p-8"
      noValidate
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Configure Your Event
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Enter your event parameters. Mastermind, Workhorse, and Devil&apos;s Advocate will collaborate locally to build and audit your plan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-cyan-300 transition hover:border-cyan-500/40 hover:bg-cyan-500/10"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Event Name */}
        <div className="md:col-span-2">
          <label htmlFor="eventName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Event Name (Optional)
          </label>
          <input
            id="eventName"
            type="text"
            value={formData.eventName}
            onChange={(e) => updateField('eventName', e.target.value)}
            placeholder="e.g., Horizon Tech Fest 2026 or Priya's Birthday"
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        {/* Event Type */}
        <div>
          <label htmlFor="eventType" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Event Type *
          </label>
          <select
            id="eventType"
            value={formData.eventType}
            onChange={(e) => updateField('eventType', e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type} className="bg-slate-900">
                {type}
              </option>
            ))}
          </select>
          {errors.eventType && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.eventType}
            </p>
          )}
        </div>

        {/* Event Date */}
        <div>
          <label htmlFor="eventDate" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Event Date *
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-cyan-400" />
            <input
              id="eventDate"
              type="date"
              min={todayISO}
              value={formData.eventDate}
              onChange={(e) => updateField('eventDate', e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          {formData.eventDate && !errors.eventDate && (
            <p className="mt-1 text-xs text-cyan-300/90">
              Selected: {formatDisplayDate(formData.eventDate)}
            </p>
          )}
          {errors.eventDate && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.eventDate}
            </p>
          )}
        </div>

        {/* Total Budget */}
        <div>
          <label htmlFor="budget" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Total Budget (INR) *
          </label>
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-violet-400" />
            <input
              id="budget"
              type="number"
              min="1"
              step="100"
              value={formData.budget}
              onChange={(e) => updateField('budget', e.target.value)}
              placeholder="150000"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          {Number(formData.budget) > 0 && !errors.budget && (
            <p className="mt-1 text-xs text-slate-400">
              Formatted: <span className="font-semibold text-emerald-300">{formatINR(formData.budget)}</span>
            </p>
          )}
          {errors.budget && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.budget}
            </p>
          )}
        </div>

        {/* Number of Guests */}
        <div>
          <label htmlFor="guests" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Number of Guests *
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-cyan-400" />
            <input
              id="guests"
              type="number"
              min="1"
              step="1"
              value={formData.guests}
              onChange={(e) => updateField('guests', e.target.value)}
              placeholder="200"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          {errors.guests && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.guests}
            </p>
          )}
        </div>
      </div>

      {/* Optional Preferences */}
      <div className="mt-6 rounded-2xl border border-slate-800/90 bg-slate-950/40 p-4 sm:p-5">
        <div className="mb-3.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Optional Preferences
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="venueSetting" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-violet-400" />
              Venue Setting
            </label>
            <select
              id="venueSetting"
              value={formData.venueSetting}
              onChange={(e) => updateField('venueSetting', e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
              <option value="hybrid">Hybrid (Indoor + Outdoor)</option>
            </select>
          </div>

          <div>
            <label htmlFor="timeSlot" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Clock className="h-3.5 w-3.5 text-cyan-400" />
              Preferred Time Slot
            </label>
            <select
              id="timeSlot"
              value={formData.timeSlot}
              onChange={(e) => updateField('timeSlot', e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>

          <div>
            <label htmlFor="duration" className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
              <span>Program Duration</span>
              <span className="font-mono text-cyan-300">{formData.preferredDurationHours} hrs</span>
            </label>
            <input
              id="duration"
              type="range"
              min="2"
              max="12"
              value={formData.preferredDurationHours}
              onChange={(e) => updateField('preferredDurationHours', Number(e.target.value))}
              className="mt-2 w-full accent-violet-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="specialRequirements" className="mb-1.5 block text-xs font-medium text-slate-300">
            Special Requirements (Optional)
          </label>
          <textarea
            id="specialRequirements"
            rows={2}
            value={formData.specialRequirements}
            onChange={(e) => updateField('specialRequirements', e.target.value)}
            placeholder="e.g., Live DJ, vegetarian catering, projector & live stream, wheelchair access..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-400">
          100% local deterministic multi-agent computation. No external paid APIs required.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>GENERATE MY EVENT PLAN</span>
        </button>
      </div>
    </form>
  );
}
