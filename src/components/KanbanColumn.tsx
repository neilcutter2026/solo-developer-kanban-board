import React, { useState, useRef, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';
import { ShieldAlert, Inbox, ChevronUp, ChevronDown } from 'lucide-react';

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  wipLimit?: number;
  showWipWarning?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateSubtask: (taskId: string, subtaskId: string, isCompleted: boolean) => void;
  onMoveStatus: (id: string, newStatus: TaskStatus) => void;
  onDropTask: (id: string, newStatus: TaskStatus) => void;
  onUpdateDueDate: (id: string, dueDate: string) => void;
}

export default function KanbanColumn({
  title,
  status,
  tasks,
  wipLimit,
  showWipWarning = true,
  onEdit,
  onDelete,
  onUpdateSubtask,
  onMoveStatus,
  onDropTask,
  onUpdateDueDate
}: KanbanColumnProps) {
  const [isOver, setIsOver] = useState(false);

  // Custom scroll navigation state and observer
  const listRef = useRef<HTMLDivElement>(null);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const checkScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setShowScrollUp(scrollTop > 4);
    setShowScrollDown(scrollHeight - scrollTop - clientHeight > 4);
  };

  const handleScroll = (direction: 'up' | 'down') => {
    const el = listRef.current;
    if (!el) return;
    const scrollAmount = direction === 'up' ? -180 : 180;
    el.scrollBy({ top: scrollAmount, behavior: 'smooth' });
  };

  useEffect(() => {
    checkScroll();

    const el = listRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(() => {
      checkScroll();
    });

    resizeObserver.observe(el);
    return () => {
      resizeObserver.disconnect();
    };
  }, [tasks]);

  // Determine if WIP Limit exceeded
  const isWipExceeded = status === 'doing' && wipLimit && tasks.length > wipLimit;

  // Header background / border styling based on status
  const getHeaderStyles = () => {
    switch (status) {
      case 'todo':
        return {
          dotBg: 'bg-indigo-500',
          badgeBg: 'bg-zinc-100 dark:bg-zinc-850 text-zinc-650 dark:text-zinc-300'
        };
      case 'doing':
        return {
          dotBg: 'bg-amber-500',
          badgeBg: isWipExceeded 
            ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-450' 
            : 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-450'
        };
      case 'done':
        return {
          dotBg: 'bg-emerald-500',
          badgeBg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-750 dark:text-emerald-400'
        };
    }
  };

  const headerStyle = getHeaderStyles();

  // HTML5 Drag Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onDropTask(taskId, status);
    }
    setIsOver(false);
  };

  return (
    <div
      id={`column-${status}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col h-full rounded-2xl border-2 transition-all duration-200 bg-zinc-50/30 dark:bg-zinc-950/20 ${
        isOver
          ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/30 dark:bg-indigo-950/10 scale-[1.005]'
          : isWipExceeded && showWipWarning
          ? 'border-rose-300 dark:border-rose-905/70'
          : 'border-zinc-100 dark:border-zinc-900'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-900">
        <div className="flex items-center gap-2.5">
          <span className={`w-2 h-2 rounded-full ${headerStyle.dotBg}`} />
          <h3 className="font-semibold text-[15px] text-zinc-700 dark:text-zinc-105 font-sans">
            {title}
          </h3>
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${headerStyle.badgeBg}`}>
            {tasks.length}
          </span>
        </div>

        {/* Doing column WIP display */}
        {status === 'doing' && wipLimit && (
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
            WIP Limit: {wipLimit}
          </span>
        )}
      </div>

      {/* WIP Warning notification block */}
      {isWipExceeded && showWipWarning && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/40 text-[11px] text-rose-700 dark:text-rose-400 flex items-start gap-2 animate-pulse">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-450" />
          <div>
            <span className="font-semibold">WIP limit exceeded!</span> Focus on completing existing tasks in progress before starting new ones.
          </div>
        </div>
      )}

      {/* Relative wrapper for custom active scroll navigation overlay */}
      <div className="relative flex-1 min-h-0 flex flex-col group/column">
        
        {/* Top Fade overlay (scrolled down indicators) */}
        <div
          className={`pointer-events-none absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-zinc-50 dark:from-zinc-950 to-transparent z-10 transition-opacity duration-300 ${
            showScrollUp ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {showScrollUp && (
          <button
            type="button"
            onClick={() => handleScroll('up')}
            className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 shadow-md text-[9px] text-zinc-500 dark:text-zinc-405 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold uppercase tracking-wider select-none animate-in fade-in slide-in-from-top-1 duration-155"
          >
            <ChevronUp className="w-3 h-3 text-zinc-500" />
            <span>Scroll Up</span>
          </button>
        )}

        {/* Task List container - Scrollable with custom thumb */}
        <div
          ref={listRef}
          onScroll={checkScroll}
          className="flex-1 p-3 overflow-y-auto space-y-3 min-h-0 select-none scroll-smooth custom-scrollbar"
        >
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onUpdateSubtask={onUpdateSubtask}
                onMoveStatus={onMoveStatus}
                onUpdateDueDate={onUpdateDueDate}
              />
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-10 px-4 text-center text-zinc-400 dark:text-zinc-600">
              <Inbox className="w-8 h-8 mb-2 stroke-[1.2] text-zinc-300 dark:text-zinc-700" />
              <p className="text-xs font-semibold">Empty stage</p>
              <p className="text-[10px] mt-0.5 opacity-80">Drag a task or click + to add</p>
            </div>
          )}
        </div>

        {/* Bottom Fade overlay (remaining scroll indicators) */}
        <div
          className={`pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-zinc-50 dark:from-zinc-950 to-transparent z-10 transition-opacity duration-300 ${
            showScrollDown ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {showScrollDown && (
          <button
            type="button"
            onClick={() => handleScroll('down')}
            className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 shadow-md text-[9px] text-zinc-500 dark:text-zinc-405 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold uppercase tracking-wider select-none animate-in fade-in slide-in-from-bottom-1 duration-155"
          >
            <ChevronDown className="w-3 h-3 text-zinc-500" />
            <span>Scroll Down</span>
          </button>
        )}
      </div>
    </div>
  );
}
