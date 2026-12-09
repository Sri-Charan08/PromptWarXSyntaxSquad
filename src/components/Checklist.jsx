import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  Plus,
  Check,
  X,
  Filter,
} from 'lucide-react';
import { formatDisplayDate, getTodayISO } from '../utils/dateUtils.js';

const PRIORITY_STYLE = {
  HIGH: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  MEDIUM: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  LOW: 'border-slate-600 bg-slate-800 text-slate-300',
};

export default function Checklist({ checklist = [], eventDate, onUpdateChecklist }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [editingId, setEditingId] = useState(null);
  const [draftDesc, setDraftDesc] = useState('');
  const [draftDeadline, setDraftDeadline] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState({
    name: '',
    description: '',
    category: 'Venue',
    priority: 'MEDIUM',
    deadline: eventDate || getTodayISO(),
  });

  const categories = ['ALL', ...Array.from(new Set(checklist.map((i) => i.category)))];
  const completedCount = checklist.filter((i) => i.completed).length;
  const progressPct =
    checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const filtered = checklist.filter((item) => {
    if (filterStatus === 'COMPLETED' && !item.completed) return false;
    if (filterStatus === 'PENDING' && item.completed) return false;
    if (filterCategory !== 'ALL' && item.category !== filterCategory) return false;
    return true;
  });

  const toggleItem = (id) => {
    const updated = checklist.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    onUpdateChecklist(updated, 'Checklist Completion Toggle');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraftDesc(item.description);
    setDraftDeadline(item.deadline);
  };

  const saveEdit = (id) => {
    const updated = checklist.map((item) =>
      item.id === id
        ? { ...item, description: draftDesc.trim() || item.description, deadline: draftDeadline }
        : item
    );
    setEditingId(null);
    onUpdateChecklist(updated, 'Checklist Task Edit');
  };

  const deleteItem = (id) => {
    const updated = checklist.filter((item) => item.id !== id);
    onUpdateChecklist(updated, 'Checklist Task Removed');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.name.trim()) return;
    const created = {
      id: `chk-custom-${Date.now()}`,
      sourceTaskId: null,
      name: newTask.name.trim(),
      description: newTask.description.trim() || 'Custom event preparation task.',
      category: newTask.category,
      priority: newTask.priority,
      deadline: newTask.deadline || eventDate || getTodayISO(),
      dependencies: [],
      completed: false,
    };
    setShowAdd(false);
    setNewTask({
      name: '',
      description: '',
      category: 'Venue',
      priority: 'MEDIUM',
      deadline: eventDate || getTodayISO(),
    });
    onUpdateChecklist([...checklist, created], 'Checklist Custom Task Added');
  };

  return (
    <div className="space-y-4">
      {/* Progress & Filter Header */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white sm:text-lg">
              Preparation Checklist ({completedCount}/{checklist.length} Done)
            </h3>
            <p className="text-xs text-slate-400">
              Deleting essential tasks or setting deadlines past {eventDate} triggers Devil&apos;s Advocate alerts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Custom Task
          </button>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Readiness Progress</span>
            <span className="font-mono font-bold text-cyan-300">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          {['ALL', 'PENDING', 'COMPLETED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filterStatus === st
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {st === 'ALL' ? 'All' : st === 'PENDING' ? 'Pending' : 'Completed'}
            </button>
          ))}

          <select
            aria-label="Filter tasks by category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="ml-auto rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add Task Form */}
      {showAdd && (
        <form
          onSubmit={handleAddTask}
          className="glass-card grid gap-3 rounded-2xl border border-violet-500/35 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Task name *"
            required
            value={newTask.name}
            onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-2"
          />
          <select
            value={newTask.category}
            onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option>Venue</option>
            <option>Catering</option>
            <option>Equipment</option>
            <option>Guest Management</option>
            <option>Decoration</option>
            <option>Photography</option>
            <option>Transportation</option>
            <option>Emergency</option>
          </select>
          <select
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="HIGH">HIGH Priority</option>
            <option value="MEDIUM">MEDIUM Priority</option>
            <option value="LOW">LOW Priority</option>
          </select>
          <input
            type="text"
            placeholder="Task description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-2"
          />
          <input
            type="date"
            max={eventDate}
            value={newTask.deadline}
            onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              Add Task
            </button>
          </div>
        </form>
      )}

      {/* Checklist Items */}
      <div className="space-y-2.5">
        {filtered.map((item) => {
          const isEditing = editingId === item.id;
          const pClass = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE.MEDIUM;

          return (
            <div
              key={item.id}
              className={`glass-card rounded-2xl border p-4 transition ${
                item.completed ? 'border-emerald-500/25 opacity-75' : 'border-slate-800/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  aria-label={`Mark ${item.name} as ${item.completed ? 'pending' : 'complete'}`}
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 shrink-0 text-cyan-400 transition hover:scale-105"
                >
                  {item.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-500 hover:text-cyan-400" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{item.id}</span>
                    <h4
                      className={`text-sm font-semibold ${
                        item.completed ? 'text-slate-400 line-through' : 'text-white'
                      }`}
                    >
                      {item.name}
                    </h4>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${pClass}`}>
                      {item.priority}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                      {item.category}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-2.5 space-y-2">
                      <input
                        type="text"
                        value={draftDesc}
                        onChange={(e) => setDraftDesc(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="date"
                          value={draftDeadline}
                          onChange={(e) => setDraftDeadline(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-slate-950"
                        >
                          <Check className="h-3 w-3" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
                        >
                          <X className="h-3 w-3" /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-cyan-300/80">
                        Deadline: {formatDisplayDate(item.deadline)}
                      </p>
                    </>
                  )}
                </div>

                {!isEditing && (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => startEdit(item)}
                      className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
            No tasks match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
}
