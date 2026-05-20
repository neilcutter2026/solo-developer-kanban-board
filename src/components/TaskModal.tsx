import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Task, Priority, SubTask, TaskStatus } from '../types';
import { DEFAULT_TAGS, TAG_COLORS } from '../data';
import { motion } from 'motion/react';

const getOffsetDateString = (offsetDays: number): string => {
  const baseDate = new Date('2026-05-20T12:00:00'); // current base offset mock date is May 20, 2026
  baseDate.setDate(baseDate.getDate() + offsetDays);
  const yyyy = baseDate.getFullYear();
  const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
  const dd = String(baseDate.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => void;
  initialTask?: Task | null;
  defaultStatus?: TaskStatus;
}

export default function TaskModal({
  isOpen,
  onClose,
  onSave,
  initialTask,
  defaultStatus = 'todo'
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<Priority>('medium');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newCustomTag, setNewCustomTag] = useState('');
  const [allTags, setAllTags] = useState<string[]>(DEFAULT_TAGS);

  // Load task values if editing
  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
      setSelectedTags(initialTask.tags);
      setDueDate(initialTask.dueDate || '');
      setSubtasks(initialTask.subtasks);

      // Check if task contains unique tags not in default, add them to local options
      const mergedTags = Array.from(new Set([...DEFAULT_TAGS, ...initialTask.tags]));
      setAllTags(mergedTags);
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('medium');
      setSelectedTags([]);
      setDueDate('');
      setSubtasks([]);
      setAllTags(DEFAULT_TAGS);
    }
  }, [initialTask, isOpen, defaultStatus]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialTask?.id,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      tags: selectedTags,
      dueDate: dueDate || undefined,
      subtasks
    });
    onClose();
  };

  // Toggle tag selection
  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Add a brand new custom tag
  const handleAddCustomTag = () => {
    const trimmed = newCustomTag.trim();
    if (!trimmed) return;
    
    // Capitalize first letter elegantly
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    
    if (!allTags.includes(formatted)) {
      setAllTags([...allTags, formatted]);
    }
    if (!selectedTags.includes(formatted)) {
      setSelectedTags([...selectedTags, formatted]);
    }
    setNewCustomTag('');
  };

  // Manage subtasks checklists
  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const newSub: SubTask = {
      id: `subtask-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: trimmed,
      isCompleted: false
    };
    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtaskCompleted = (id: string) => {
    setSubtasks(
      subtasks.map((st) => (st.id === id ? { ...st, isCompleted: !st.isCompleted } : st))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter((st) => st.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
      />

      {/* Modal Dialog Window */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-150 dark:border-slate-800/80">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {initialTask ? 'Modify Task Details' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Card Title Input */}
          <div className="space-y-1.5">
            <label htmlFor="task-title-input" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title-input"
              type="text"
              required
              placeholder="e.g. Integrate Gemini client components"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          {/* Description Textarea */}
          <div className="space-y-1.5">
            <label htmlFor="task-desc-input" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Description / Actionable Notes
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              placeholder="Add specific context details, documentation links, or technical instructions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-500 transition-all text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Stage Selector */}
            <div className="space-y-1.5">
              <label htmlFor="task-status-select" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Board Stage
              </label>
              <select
                id="task-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-800 dark:text-slate-100 text-sm focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium"
              >
                <option value="todo">To Do</option>
                <option value="doing">Doing</option>
                <option value="done">Done</option>
              </select>
            </div>

            {/* Target Due Date Input */}
            <div className="space-y-1.5 font-sans">
              <label htmlFor="task-date-input" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Due Date
              </label>
              <div className="flex gap-1.5 items-center">
                <input
                  id="task-date-input"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="flex-grow px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-800 dark:text-slate-100 text-sm focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium font-sans"
                />
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="p-2 py-1.5 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-605 dark:bg-rose-955/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 rounded-xl transition-colors cursor-pointer shrink-0 font-sans"
                    title="Clear Due Date"
                  >
                    Clear
                  </button>
                )}
              </div>
              
              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-1 pt-1 font-sans">
                {[
                  { label: 'Today', offset: 0 },
                  { label: 'Tomorrow', offset: 1 },
                  { label: 'In 3 Days', offset: 3 },
                  { label: 'Next Wk', offset: 7 }
                ].map((item) => {
                  const targetStr = getOffsetDateString(item.offset);
                  const isSelected = dueDate === targetStr;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setDueDate(targetStr)}
                      className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/60 ring-1 ring-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-450 bg-white/50 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Priority Levels - Premium toggle UI */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Task Priority
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                const isSelected = priority === p;
                let activeColors = '';
                if (p === 'low') activeColors = 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-450 dark:border-emerald-900/60';
                if (p === 'medium') activeColors = 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/30 dark:text-amber-450 dark:border-amber-900/60';
                if (p === 'high') activeColors = 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/30 dark:text-rose-450 dark:border-rose-900/60';

                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer capitalize ${
                      isSelected
                        ? `${activeColors} ring-2 ring-offset-1 ring-slate-200 dark:ring-slate-800`
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checklist Builder Section */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Subtasks Checklist Builder
            </span>
            
            {/* Existing Subtasks lists */}
            {subtasks.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto p-1 border border-slate-100 dark:border-slate-800/80 rounded-xl bg-slate-50/20 dark:bg-slate-950/10">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 shadow-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSubtaskCompleted(st.id)}
                        className="text-slate-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 ${st.isCompleted ? 'text-emerald-500 fill-emerald-50 dark:fill-emerald-950/20' : ''}`}
                        />
                      </button>
                      <span className={`text-xs text-slate-750 dark:text-slate-300 ${st.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        {st.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(st.id)}
                      className="p-1 rounded text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Input row targeting new subtask creation and binding enter key */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Break this task down into subtasks..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-grow px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs bg-slate-50/40 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400 border border-slate-200/80 dark:border-slate-800/80 font-bold transition-all text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Tags Matrix / Selector Selection list */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Apply Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                // Custom color lookups
                const style = TAG_COLORS[tag] || { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300' };

                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} border-indigo-400/50 dark:border-indigo-600/50 ring-2 ring-indigo-500/10`
                        : 'border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850/50'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {/* Infield row to construct new Custom Tags directly */}
            <div className="flex items-center gap-2 pt-1 pb-2">
              <input
                type="text"
                placeholder="Write custom tag title..."
                value={newCustomTag}
                onChange={(e) => setNewCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-850 bg-slate-50/40 dark:bg-slate-950/20 text-slate-850 dark:text-slate-200 placeholder-slate-400 rounded-xl focus:bg-white dark:focus:bg-slate-950 focus:outline-none transition-all w-48"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 font-bold text-xs text-slate-600 dark:text-slate-250 border border-slate-200/60 dark:border-slate-800/60 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all cursor-pointer"
              >
                Create Tag
              </button>
            </div>
          </div>
        </form>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-150 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-850 rounded-xl transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer hover:shadow-indigo-500/20 transition-all focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {initialTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
