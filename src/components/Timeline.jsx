import React, { useState } from 'react';
import {
  Clock,
  Pencil,
  Check,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  Wand2,
} from 'lucide-react';
import {
  calculateDurationMinutes,
  formatDuration,
  formatTime12h,
} from '../utils/dateUtils.js';
import { detectScheduleConflicts, resolveScheduleConflicts } from '../services/scheduleService.js';

const STAGE_COLOR = {
  Preparation: 'bg-slate-600',
  'Venue Setup': 'bg-violet-500',
  'Equipment Testing': 'bg-indigo-500',
  'Guest Arrival': 'bg-cyan-500',
  'Opening Ceremony': 'bg-sky-500',
  'Main Activity': 'bg-fuchsia-500',
  'Refreshment Break': 'bg-emerald-500',
  'Closing Activities': 'bg-amber-500',
  Cleanup: 'bg-slate-500',
};

export default function Timeline({ schedule = [], eventInput, onUpdateSchedule }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBlock, setNewBlock] = useState({
    stage: 'Main Activity',
    activityName: '',
    startTime: '18:00',
    endTime: '18:45',
    description: '',
    responsibleTask: 'Event Coordinator',
  });

  const conflicts = detectScheduleConflicts(schedule, eventInput);
  const conflictIds = new Set(conflicts.flatMap((c) => c.affectedIds || []));
  const totalScheduledMinutes = schedule.reduce(
    (sum, item) => sum + Math.max(15, item.durationMinutes || 30),
    0
  );

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item });
  };

  const saveEdit = () => {
    const durationMinutes = calculateDurationMinutes(draft.startTime, draft.endTime);
    const updated = schedule.map((item) =>
      item.id === editingId
        ? { ...draft, durationMinutes: Math.max(0, durationMinutes) }
        : item
    );
    setEditingId(null);
    onUpdateSchedule(updated, 'Schedule Activity Edit');
  };

  const toggleStatus = (id) => {
    const updated = schedule.map((item) =>
      item.id === id
        ? {
            ...item,
            status: item.status === 'Completed' ? 'Scheduled' : 'Completed',
          }
        : item
    );
    onUpdateSchedule(updated, 'Schedule Status Update');
  };

  const deleteBlock = (id) => {
    const updated = schedule.filter((item) => item.id !== id);
    onUpdateSchedule(updated, 'Schedule Activity Removed');
  };

  const handleAddBlock = (e) => {
    e.preventDefault();
    if (!newBlock.activityName.trim()) return;
    const durationMinutes = calculateDurationMinutes(newBlock.startTime, newBlock.endTime);
    const created = {
      id: `sch-custom-${Date.now()}`,
      ...newBlock,
      activityName: newBlock.activityName.trim(),
      description: newBlock.description.trim() || 'Custom user-added schedule block.',
      durationMinutes: Math.max(0, durationMinutes),
      status: 'Scheduled',
    };
    setShowAddForm(false);
    setNewBlock({
      stage: 'Main Activity',
      activityName: '',
      startTime: '18:00',
      endTime: '18:45',
      description: '',
      responsibleTask: 'Event Coordinator',
    });
    onUpdateSchedule([...schedule, created], 'Schedule Activity Added');
  };

  const handleAutoResolve = () => {
    const fixed = resolveScheduleConflicts(schedule, eventInput);
    onUpdateSchedule(fixed, 'Schedule Conflict Auto-Repair');
  };

  return (
    <div className="space-y-4">
      {/* Header & Proportional Gantt Strip */}
      <div className="glass-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white sm:text-lg">
              Chronological Event Timeline ({schedule.length} blocks • {formatDuration(totalScheduledMinutes)})
            </h3>
            <p className="text-xs text-slate-400">
              Edit any activity timing or add custom blocks. Devil&apos;s Advocate revalidates overlaps automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {conflicts.length > 0 && (
              <button
                type="button"
                onClick={handleAutoResolve}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/40 transition hover:bg-amber-500/30"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Auto-Fix {conflicts.length} Conflict{conflicts.length > 1 ? 's' : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Block
            </button>
          </div>
        </div>

        {/* Visual Day-Span Gantt Bar */}
        {schedule.length > 0 && (
          <div className="space-y-2">
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-800">
              {schedule.map((item) => {
                const widthPct = Math.max(
                  3,
                  ((item.durationMinutes || 30) / Math.max(1, totalScheduledMinutes)) * 100
                );
                const hasConflict = conflictIds.has(item.id);
                const colorCls = hasConflict
                  ? 'bg-rose-500'
                  : STAGE_COLOR[item.stage] || 'bg-cyan-500';
                return (
                  <div
                    key={item.id}
                    title={`${item.activityName} (${formatTime12h(item.startTime)}–${formatTime12h(item.endTime)})`}
                    className={`h-full border-r border-[#050816] last:border-r-0 ${colorCls}`}
                    style={{ width: `${widthPct}%` }}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
              <span>Start: {formatTime12h(schedule[0]?.startTime)}</span>
              <span>Proportional Run-of-Show Distribution</span>
              <span>End: {formatTime12h(schedule[schedule.length - 1]?.endTime)}</span>
            </div>
          </div>
        )}
      </div>

      {conflicts.length > 0 && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-300">
            <AlertTriangle className="h-4 w-4" />
            Schedule Conflict Detector Flagged {conflicts.length} Issue(s)
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-rose-200/90">
            {conflicts.map((c) => (
              <li key={c.id}>
                <span className="font-semibold">[{c.severity}]</span> {c.message}{' '}
                {c.suggestedFix && (
                  <span className="text-cyan-300">Suggested: {c.suggestedFix}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddBlock}
          className="glass-card grid gap-3 rounded-2xl border border-violet-500/30 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Activity name *"
            value={newBlock.activityName}
            onChange={(e) => setNewBlock({ ...newBlock, activityName: e.target.value })}
            required
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none sm:col-span-2"
          />
          <input
            type="time"
            value={newBlock.startTime}
            onChange={(e) => setNewBlock({ ...newBlock, startTime: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
          <input
            type="time"
            value={newBlock.endTime}
            onChange={(e) => setNewBlock({ ...newBlock, endTime: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Description"
            value={newBlock.description}
            onChange={(e) => setNewBlock({ ...newBlock, description: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none sm:col-span-2 lg:col-span-3"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Save Block
            </button>
          </div>
        </form>
      )}

      {/* Timeline list */}
      <div className="relative space-y-3 pl-4 before:absolute before:bottom-3 before:left-1.5 before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-violet-500 before:via-cyan-500 before:to-slate-700">
        {schedule.map((item) => {
          const isEditing = editingId === item.id;
          const hasConflict = conflictIds.has(item.id);
          const isCompleted = item.status === 'Completed';

          return (
            <div
              key={item.id}
              className={`glass-card relative rounded-2xl border p-4 transition ${
                hasConflict
                  ? 'border-rose-500/60 bg-rose-950/15'
                  : isCompleted
                    ? 'border-emerald-500/30 opacity-85'
                    : 'border-slate-800/80'
              }`}
            >
              <span
                className={`absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-[#060918] ${
                  hasConflict
                    ? 'bg-rose-500'
                    : isCompleted
                      ? 'bg-emerald-400'
                      : 'bg-cyan-400'
                }`}
              />

              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={draft.activityName}
                      onChange={(e) => setDraft({ ...draft, activityName: e.target.value })}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-3"
                    />
                    <input
                      type="time"
                      value={draft.startTime}
                      onChange={(e) => setDraft({ ...draft, startTime: e.target.value })}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                    <input
                      type="time"
                      value={draft.endTime}
                      onChange={(e) => setDraft({ ...draft, endTime: e.target.value })}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={draft.responsibleTask}
                      onChange={(e) => setDraft({ ...draft, responsibleTask: e.target.value })}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
                    >
                      <Check className="h-3.5 w-3.5" /> Save &amp; Revalidate
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300">
                        <Clock className="h-3 w-3" />
                        {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                        {formatDuration(item.durationMinutes)}
                      </span>
                      <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                        {item.stage}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white sm:text-base">
                      {item.activityName}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-cyan-300/80">
                      Owner Task: <span className="font-medium">{item.responsibleTask}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(item.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        isCompleted
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {item.status}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${item.activityName}`}
                      onClick={() => startEdit(item)}
                      className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-300 hover:border-violet-500/40 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.activityName}`}
                      onClick={() => deleteBlock(item.id)}
                      className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
