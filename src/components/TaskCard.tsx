import React, { useState } from 'react';
import { Calendar, CheckSquare, Edit, Trash2, ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { PRIORITY_COLORS, TAG_COLORS } from '../data';
import { motion, AnimatePresence } from 'motion/react';

interface TaskCardProps {
  key?: string;
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateSubtask: (taskId: string, subtaskId: string, isCompleted: boolean) => void;
  onMoveStatus: (id: string, newStatus: TaskStatus) => void;
  onUpdateDueDate: (id: string, dueDate: string) => void;
}

const getOffsetDateString = (offsetDays: number): string => {
  const baseDate = new Date('2026-05-20T12:00:00'); // current base offset mock date is May 20, 2026
  baseDate.setDate(baseDate.getDate() + offsetDays);
  const yyyy = baseDate.getFullYear();
  const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
  const dd = String(baseDate.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onUpdateSubtask,
  onMoveStatus,
  onUpdateDueDate
}: TaskCardProps) {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isEditingDate, setIsEditingDate] = useState(false);

  // Compare due date to determine if overdue
  const isOverdue = (): boolean => {
    if (!task.dueDate || task.status === 'done') return false;
    
    // Target Date (YYYY-MM-DD from task)
    const targetDate = new Date(task.dueDate + 'T23:59:59'); 
    
    // Today's Date (system time is May 20, 2026)
    const today = new Date('2026-05-20T00:00:00'); 
    
    // Clear time for date-only comparison
    targetDate.setHours(23, 59, 59, 999);
    today.setHours(0, 0, 0, 0);

    return targetDate.getTime() < today.getTime();
  };

  const overdue = isOverdue();

  // Subtask completed count
  const completedSubtasksCount = task.subtasks.filter((st) => st.isCompleted).length;
  const totalSubtasksCount = task.subtasks.length;
  const progressPercent = totalSubtasksCount > 0 ? (completedSubtasksCount / totalSubtasksCount) * 100 : 0;

  // Render priority pill
  const priorityStyle = PRIORITY_COLORS[task.priority];

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  // Human-readable due date formatter
  const formatDueDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr + 'T12:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      layoutId={`card-${task.id}`}
      draggable={!isEditingDate}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`group relative flex flex-col gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md dark:shadow-black/20 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-40 scale-95 border-dashed border-indigo-400 dark:border-indigo-600' : ''
      }`}
    >
      {/* Header Info */}
      <div className="flex items-start justify-between gap-2">
        {/* Priority Badge */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${priorityStyle.bg} ${priorityStyle.text} border ${priorityStyle.border}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.indicator}`} />
          {task.priority}
        </span>

        {/* Action Controls */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Edit Task"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Delete Task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-semibold text-[15px] leading-tight text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {task.title}
        </h4>
        {task.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Tags Wrapper */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.map((tag) => {
            const style = TAG_COLORS[tag] || { bg: 'bg-slate-50 dark:bg-slate-800/40', text: 'text-slate-600 dark:text-slate-400' };
            return (
              <span
                key={tag}
                className={`text-[10px] font-medium px-2 py-0.5 rounded-md ${style.bg} ${style.text}`}
              >
                {tag}
              </span>
            );
          })}
        </div>
      )}

      {/* Subtasks Progress Indicator */}
      {totalSubtasksCount > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowSubtasks(!showSubtasks)}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                Checklist ({completedSubtasksCount}/{totalSubtasksCount})
              </span>
              {showSubtasks ? (
                <ChevronUp className="w-3 h-3 text-slate-400" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>
            <span className="text-[10px] text-slate-400 font-mono">
              {Math.round(progressPercent)}%
            </span>
          </div>

          {/* Subtask micro-progress bar */}
          <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                task.status === 'done' ? 'bg-emerald-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Expanded Inline Checklist items list */}
          <AnimatePresence>
            {showSubtasks && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-1.5 pt-2 pl-2">
                  {task.subtasks.map((st) => (
                    <label
                      key={st.id}
                      className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={st.isCompleted}
                        onChange={(e) => onUpdateSubtask(task.id, st.id, e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-indigo-500 focus:ring-indigo-400 h-3.5 w-3.5 cursor-pointer dark:bg-slate-800"
                      />
                      <span className={`${st.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        {st.title}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Footer Info line: Date + Manual Arrows */}
      <div className="flex flex-col gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 text-xs text-slate-400">
        {isEditingDate ? (
          <div 
            className="flex flex-col gap-1.5 p-2 bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/50 dark:border-zinc-800 rounded-lg animate-in fade-in duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500">Edit Due Date</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditingDate(false);
                }}
                className="text-[10px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 font-bold hover:underline cursor-pointer"
              >
                Close
              </button>
            </div>
            
            <div className="flex gap-1.5 items-center">
              <input
                type="date"
                defaultValue={task.dueDate || ''}
                onChange={(e) => {
                  onUpdateDueDate(task.id, e.target.value);
                  setIsEditingDate(false);
                }}
                className="flex-grow px-2 py-1 text-xs border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900 rounded-md focus:outline-none text-slate-850 dark:text-slate-100 cursor-pointer"
              />
              {task.dueDate && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateDueDate(task.id, '');
                    setIsEditingDate(false);
                  }}
                  className="px-2 py-1 text-[10px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-200 dark:border-rose-900/60 rounded-md hover:bg-rose-100 cursor-pointer transition-colors"
                  title="Remove due date"
                >
                  Clear
                </button>
              )}
            </div>
            
            <div className="flex gap-1 flex-wrap font-sans">
              {[
                { label: 'Today', offset: 0 },
                { label: 'Tomorrow', offset: 1 },
                { label: 'In 3 Days', offset: 3 },
                { label: 'Next Wk', offset: 7 }
              ].map((item) => {
                const targetStr = getOffsetDateString(item.offset);
                const isSelected = task.dueDate === targetStr;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateDueDate(task.id, targetStr);
                      setIsEditingDate(false);
                    }}
                    className={`px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/60'
                        : 'border-zinc-250 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900/70 hover:bg-zinc-50 dark:hover:bg-zinc-850'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            {/* Due Date Display / Add Trigger Button */}
            {task.dueDate ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditingDate(true);
                }}
                className={`flex items-center gap-1.5 font-medium px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all cursor-pointer text-left select-none border border-transparent hover:border-zinc-250 dark:hover:border-zinc-800 max-w-[85%] ${
                  overdue
                    ? 'bg-rose-50 dark:bg-rose-950/25 text-rose-600 dark:text-rose-400 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-350'
                }`}
                title="Click to edit Target Due Date directly"
              >
                <Calendar className="w-3.5 h-3.5 stroke-[2]" />
                <span className="text-[11px] truncate">{formatDueDate(task.dueDate)}</span>
                {overdue && <span className="text-[9px] uppercase tracking-wider font-extrabold ml-1 shrink-0">Overdue</span>}
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditingDate(true);
                }}
                className="flex items-center gap-1.5 font-medium px-2 py-1 rounded-md text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/55 dark:hover:bg-indigo-950/20 border border-transparent hover:border-zinc-250 dark:hover:border-zinc-850 transition-all cursor-pointer text-[11px] select-none"
                title="Set Target Due Date"
              >
                <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>+ Set Due</span>
              </button>
            )}

            {/* Manual Keyboard/Accessibility Mobile Phase Advance Arrows */}
            <div className="flex items-center gap-1 self-end ml-auto shrink-0">
              {task.status !== 'todo' && (
                <button
                  type="button"
                  onClick={() => {
                    const prevStatus: Record<'doing' | 'done', 'todo' | 'doing'> = {
                      doing: 'todo',
                      done: 'doing'
                    };
                    onMoveStatus(task.id, prevStatus[task.status as 'doing' | 'done']);
                  }}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                  title="Move Left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}

              {task.status !== 'done' && (
                <button
                  type="button"
                  onClick={() => {
                    const nextStatus: Record<'todo' | 'doing', 'doing' | 'done'> = {
                      todo: 'doing',
                      doing: 'done'
                    };
                    onMoveStatus(task.id, nextStatus[task.status as 'todo' | 'doing']);
                  }}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                  title="Move Right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
