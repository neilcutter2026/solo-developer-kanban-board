import { useState, useEffect, useMemo } from 'react';
import { Task, TaskStatus, FilterState, BoardSettings } from './types';
import { INITIAL_TASKS } from './data';
import Header from './components/Header';
import KanbanColumn from './components/KanbanColumn';
import TaskModal from './components/TaskModal';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, RotateCcw, BarChart3, X, Check } from 'lucide-react';

const STORAGE_TASKS_KEY = 'vibekanban_tasks_v1';
const STORAGE_SETTINGS_KEY = 'vibekanban_settings_v1';

export default function App() {
  // 1. Core States with lazy initiation
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TASKS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse saved tasks from localStorage:', e);
    }
    return INITIAL_TASKS;
  });

  const [settings, setSettings] = useState<BoardSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse board settings from localStorage:', e);
    }
    return {
      wipLimitDoing: 3,
      showWipLimitWarning: true,
      theme: 'light'
    };
  });

  const [filterState, setFilterState] = useState<FilterState>({
    search: '',
    priority: 'all',
    tag: 'all',
    onlyOverdue: false
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeEditTask, setActiveEditTask] = useState<Task | null>(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState<TaskStatus>('todo');

  // Custom premium overlays
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [reportData, setReportData] = useState<{
    todo: number;
    doing: number;
    done: number;
    points: number;
  } | null>(null);

  // 2. Synchronize to Local Storage on updates
  useEffect(() => {
    localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // 3. Document-level theme class manipulation
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // 4. Gather all populated tags dynamically
  const availableTags = useMemo(() => {
    const tagsSet = new Set<string>();
    tasks.forEach((task) => {
      task.tags.forEach((tag) => tagsSet.add(tag));
    });
    return Array.from(tagsSet);
  }, [tasks]);

  // 5. Compute metric total counts
  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  // 6. Overdue checking helper for filtering
  const isTaskOverdue = (task: Task): boolean => {
    if (!task.dueDate || task.status === 'done') return false;
    const targetDate = new Date(task.dueDate + 'T23:59:59');
    const today = new Date('2026-05-20T00:00:00'); // current mock current time is 2026-05-20
    targetDate.setHours(23, 59, 59, 999);
    today.setHours(0, 0, 0, 0);
    return targetDate.getTime() < today.getTime();
  };

  // 7. Filter Board tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Metric match A: Search text
      if (filterState.search.trim()) {
        const query = filterState.search.toLowerCase().trim();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }
      // Metric match B: Priority
      if (filterState.priority !== 'all') {
        if (task.priority !== filterState.priority) return false;
      }
      // Metric match C: Tag
      if (filterState.tag !== 'all') {
        if (!task.tags.includes(filterState.tag)) return false;
      }
      // Metric match D: Overdue targets
      if (filterState.onlyOverdue) {
        if (!isTaskOverdue(task)) return false;
      }

      return true;
    });
  }, [tasks, filterState]);

  // Divide tasks into column pools
  const columnsTodo = useMemo(() => filteredTasks.filter((t) => t.status === 'todo'), [filteredTasks]);
  const columnsDoing = useMemo(() => filteredTasks.filter((t) => t.status === 'doing'), [filteredTasks]);
  const columnsDone = useMemo(() => filteredTasks.filter((t) => t.status === 'done'), [filteredTasks]);

  // 8. CRUD Actions definitions
  const handleSaveTask = (fields: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => {
    if (fields.id) {
      // EDIT:
      setTasks(
        tasks.map((task) =>
          task.id === fields.id
            ? {
                ...task,
                title: fields.title,
                description: fields.description,
                status: fields.status,
                priority: fields.priority,
                tags: fields.tags,
                dueDate: fields.dueDate,
                subtasks: fields.subtasks
              }
            : task
        )
      );
    } else {
      // CREATE:
      const newTask: Task = {
        ...fields,
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now()
      };
      setTasks([newTask, ...tasks]);
    }
  };

  const handleDeleteTask = (id: string) => {
    const taskToDelete = tasks.find((t) => t.id === id);
    if (!taskToDelete) return;
    
    // Set pending delete to open custom stylish confirmation dialog
    setTaskPendingDelete(taskToDelete);
  };

  const handleUpdateSubtask = (taskId: string, subtaskId: string, isCompleted: boolean) => {
    setTasks(
      tasks.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: task.subtasks.map((st) => (st.id === subtaskId ? { ...st, isCompleted } : st))
        };
      })
    );
  };

  const handleMoveStatus = (id: string, newStatus: TaskStatus) => {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, status: newStatus } : task))
    );
  };

  const handleDropTask = (id: string, newStatus: TaskStatus) => {
    handleMoveStatus(id, newStatus);
  };

  const handleUpdateDueDate = (id: string, dueDate: string) => {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, dueDate: dueDate || undefined } : task))
    );
  };

  const openCreateModal = () => {
    setActiveEditTask(null);
    setDefaultModalStatus('todo');
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setActiveEditTask(task);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors overflow-hidden">
      {/* Dynamic Filter / Action Header */}
      <Header
        theme={settings.theme}
        onThemeChange={(theme) => setSettings({ ...settings, theme })}
        doneCount={doneCount}
        totalCount={totalCount}
        filterState={filterState}
        onFilterChange={setFilterState}
        availableTags={availableTags}
        settings={settings}
        onSettingsChange={setSettings}
        onAddTaskClick={openCreateModal}
      />

      {/* Bento Grid Main Layout */}
      <main className="flex-grow p-6 overflow-y-auto lg:overflow-hidden min-h-0 bg-zinc-50 dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto h-full grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
          
          {/* Main Bento Piece: Kanban Workspace Columns (occupies col-span-8) */}
          <section className="lg:col-span-8 h-full flex flex-col bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm min-h-[500px] lg:min-h-0 overflow-hidden animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Kanban Workspace
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-805 text-zinc-500 dark:text-zinc-450">
                  Sprint Active
                </span>
              </div>
            </div>

            {/* Column grid containing Stage boards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-grow min-h-0 overflow-hidden">
              {/* Column checklist: 1. To Do */}
              <KanbanColumn
                title="To Do"
                status="todo"
                tasks={columnsTodo}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                onUpdateSubtask={handleUpdateSubtask}
                onMoveStatus={handleMoveStatus}
                onDropTask={handleDropTask}
                onUpdateDueDate={handleUpdateDueDate}
              />

              {/* Column checklist: 2. Doing */}
              <KanbanColumn
                title="Doing (Focus Column)"
                status="doing"
                tasks={columnsDoing}
                wipLimit={settings.wipLimitDoing}
                showWipWarning={settings.showWipLimitWarning}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                onUpdateSubtask={handleUpdateSubtask}
                onMoveStatus={handleMoveStatus}
                onDropTask={handleDropTask}
                onUpdateDueDate={handleUpdateDueDate}
              />

              {/* Column checklist: 3. Done */}
              <KanbanColumn
                title="Done"
                status="done"
                tasks={columnsDone}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                onUpdateSubtask={handleUpdateSubtask}
                onMoveStatus={handleMoveStatus}
                onDropTask={handleDropTask}
                onUpdateDueDate={handleUpdateDueDate}
              />
            </div>
          </section>

          {/* Right Bento Column stack containing developer metrics */}
          <div className="lg:col-span-4 flex flex-col gap-5 h-full overflow-y-auto lg:overflow-y-auto pr-1 pb-2">
            
            {/* 1. Dynamic Focus Widget (Top Right) */}
            <section className="bg-gradient-to-br from-indigo-50/60 to-slate-100/50 dark:from-indigo-950/20 dark:to-zinc-900 border border-zinc-250 dark:border-zinc-800/80 rounded-2xl p-5 shadow-sm animate-in fade-in duration-300 delay-75">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                  Current Focus
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                  <span className="text-[10.5px] font-mono text-indigo-600 dark:text-indigo-400">Active</span>
                </div>
              </div>

              {columnsDoing.length > 0 ? (
                <div className="space-y-3.5">
                  <div>
                    <div className="text-base font-bold text-zinc-800 dark:text-zinc-100 tracking-tight line-clamp-2">
                      {columnsDoing[0].title}
                    </div>
                    {columnsDoing[0].description && (
                      <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                        {columnsDoing[0].description}
                      </p>
                    )}
                  </div>

                  {/* Due warn line */}
                  {columnsDoing[0].dueDate && (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium p-1 bg-zinc-100 dark:bg-zinc-800/40 rounded-lg w-fit">
                      <span>📅</span>
                      <span>Target: {columnsDoing[0].dueDate}</span>
                    </div>
                  )}

                  {/* Subtask micro status tracker */}
                  {columnsDoing[0].subtasks.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>Checklist progress</span>
                        <span>
                          {columnsDoing[0].subtasks.filter(s => s.isCompleted).length}/
                          {columnsDoing[0].subtasks.length}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              (columnsDoing[0].subtasks.filter(s => s.isCompleted).length /
                                columnsDoing[0].subtasks.length) *
                              100
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-2">
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    No active tasks in Doing column
                  </p>
                  <p className="text-xs text-zinc-450 dark:text-zinc-500 mt-1 leading-normal">
                    Let's prioritize: drag a task to the focus column to activate real-time focus metric.
                  </p>
                </div>
              )}

              {/* Pomodoro Simulated UI block */}
              <div className="mt-4 pt-3.5 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-zinc-555 dark:text-zinc-400">
                  <span>⏱️ Pomodoro:</span> 
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">25:00</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                  <span className="w-2 h-2 bg-zinc-350 dark:bg-zinc-700 rounded-full"></span>
                  <span className="w-2 h-2 bg-zinc-350 dark:bg-zinc-700 rounded-full"></span>
                </div>
              </div>
            </section>

            {/* 2. Double Widget row: Completion Health & board points velocity */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* Build Status Card Widget */}
              <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  BUILD STATUS
                </h3>
                <div className="my-4 text-center">
                  <div className="text-3xl font-mono font-extrabold text-emerald-500">
                    {totalCount > 0 ? `${Math.round((doneCount / totalCount) * 100)}%` : '0%'}
                  </div>
                  <div className="text-[9px] text-zinc-450 dark:text-zinc-500 uppercase font-bold tracking-wider mt-1">
                    Success Rate
                  </div>
                </div>
              </section>

              {/* Velocity Score Card Widget */}
              <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  VELOCITY
                </h3>
                {/* Dynamically calculate task points based on priority */}
                <div className="my-4 text-center">
                  <div className="text-3xl font-mono font-extrabold text-blue-500 font-bold">
                    {tasks.reduce((sum, task) => {
                      if (task.status === 'done') {
                        const pts = task.priority === 'high' ? 3 : task.priority === 'medium' ? 2 : 1;
                        return sum + pts;
                      }
                      return sum;
                    }, 0)}
                  </div>
                  <div className="text-[9px] text-zinc-450 dark:text-zinc-500 uppercase font-bold tracking-wider mt-1">
                    Weekly Points
                  </div>
                </div>
              </section>

            </div>

            {/* 3. Resources & Shortcuts list */}
            <section className="bg-zinc-100/40 dark:bg-zinc-900/10 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                Workspace Shortcuts
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setFilterState({
                      search: '',
                      priority: 'all',
                      tag: 'all',
                      onlyOverdue: false
                    });
                  }}
                  className="p-2 bg-white hover:bg-zinc-50 dark:bg-zinc-900/60 dark:hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-[11px] text-zinc-650 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 transition-colors text-left cursor-pointer"
                >
                  <span className="text-blue-500 font-semibold">◆</span> Reset Filters
                </button>
                <button
                  onClick={openCreateModal}
                  className="p-2 bg-white hover:bg-zinc-50 dark:bg-zinc-900/60 dark:hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-[11px] text-zinc-650 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 transition-colors text-left cursor-pointer"
                >
                  <span className="text-orange-500 font-semibold">◆</span> Quick Add
                </button>
                <button
                  onClick={() => setIsResetConfirmOpen(true)}
                  className="p-2 bg-white hover:bg-zinc-50 dark:bg-zinc-900/60 dark:hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-[11px] text-zinc-650 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 transition-colors text-left cursor-pointer"
                >
                  <span className="text-rose-500 font-semibold">◆</span> Reset Board
                </button>
                <button
                  onClick={() => {
                    const points = tasks.reduce((sum, task) => {
                      if (task.status === 'done') {
                        return sum + (task.priority === 'high' ? 3 : task.priority === 'medium' ? 2 : 1);
                      }
                      return sum;
                    }, 0);
                    setReportData({
                      todo: columnsTodo.length,
                      doing: columnsDoing.length,
                      done: columnsDone.length,
                      points
                    });
                  }}
                  className="p-2 bg-white hover:bg-zinc-50 dark:bg-zinc-900/60 dark:hover:bg-zinc-800 rounded-xl flex items-center gap-2 text-[11px] text-zinc-650 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 transition-colors text-left cursor-pointer"
                >
                  <span className="text-emerald-500 font-semibold">◆</span> Quick Report
                </button>
              </div>
            </section>

          </div>

        </div>
      </main>

      {/* Footer Status Bar matching Bento design */}
      <footer className="px-6 py-3 border-t border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 text-[10px] uppercase tracking-widest text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0 transition-colors select-none font-sans">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            PRODUCTION STATUS: ONLINE
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            DATABASE ENGINE: LOCAL STORAGE
          </div>
        </div>
        <div className="font-mono text-[9px] text-zinc-400 dark:text-zinc-600">
          V1.0.4-STABLE &copy; 2026 SOLODEV SYSTEMS
        </div>
      </footer>

      {/* Popup Dialog details editing interface */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={activeEditTask}
        defaultStatus={defaultModalStatus}
      />

      {/* 1. Custom premium task deletion confirmation overlay */}
      <AnimatePresence>
        {taskPendingDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs"
              onClick={() => setTaskPendingDelete(null)}
            />
            
            {/* Dialogue Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-5 shadow-2xl z-10"
            >
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl text-rose-500 shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 grow min-w-0 font-sans">
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                    Delete Workspace Task
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                    Are you sure you want to permanently delete the task <span className="font-semibold text-zinc-805 dark:text-zinc-150">"{taskPendingDelete.title}"</span>? This will remove all associated subtasks and checklist achievements.
                  </p>
                </div>
              </div>
              
              {/* Footer controls button row */}
              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex justify-end gap-3.5 text-xs font-semibold">
                <button
                  onClick={() => setTaskPendingDelete(null)}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-150 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-650 dark:text-zinc-300 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setTasks(tasks.filter((t) => t.id !== taskPendingDelete.id));
                    setTaskPendingDelete(null);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-550 dark:bg-rose-650 dark:hover:bg-rose-600 text-white rounded-xl flex items-center gap-1.5 shadow-sm shadow-rose-200 dark:shadow-none transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Task
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Custom premium reset board confirmation overlay */}
      <AnimatePresence>
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs"
              onClick={() => setIsResetConfirmOpen(false)}
            />
            
            {/* Dialogue Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-sm w-full p-5 shadow-2xl z-10"
            >
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl text-amber-500 shrink-0">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 grow min-w-0 font-sans">
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                    Reset Board Workspace
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                    This will reset your entire Kanban workspace tasks to the starting setup sprint. All current tasks and completions will be lost. This cannot be undone.
                  </p>
                </div>
              </div>
              
              {/* Footer controls button row */}
              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex justify-end gap-3 text-xs font-semibold">
                <button
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-150 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-650 dark:text-zinc-300 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setTasks(INITIAL_TASKS);
                    setIsResetConfirmOpen(false);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-550 dark:bg-rose-650 dark:hover:bg-rose-600 text-white rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  Reset Board
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Custom premium Metrics report overlay */}
      <AnimatePresence>
        {reportData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs"
              onClick={() => setReportData(null)}
            />
            
            {/* Dialogue Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-zinc-150 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight font-sans">
                    Sprint Performance Metrics
                  </h3>
                </div>
                <button
                  onClick={() => setReportData(null)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Stats details grid */}
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200/60 dark:border-zinc-800/60">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 block mb-1">
                      Active Tasks
                    </span>
                    <span className="text-2xl font-mono font-bold text-zinc-800 dark:text-zinc-100">
                      {reportData.todo + reportData.doing}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200/60 dark:border-zinc-800/60">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 block mb-1">
                      Done Stage
                    </span>
                    <span className="text-2xl font-mono font-bold text-emerald-500">
                      {reportData.done}
                    </span>
                  </div>
                </div>

                {/* Stage lists */}
                <div className="space-y-1.5 font-sans">
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>To Do Status</span>
                    <span className="font-mono text-zinc-800 dark:text-zinc-200 font-semibold">{reportData.todo} tasks</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Doing Focus Status</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">{reportData.doing} tasks</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Completed Tasks</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{reportData.done} tasks</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-1.5 border-t border-zinc-100 dark:border-zinc-800">
                    <span>Priority Point Velocity</span>
                    <span className="font-mono text-blue-500 font-bold">{reportData.points} points</span>
                  </div>
                </div>

                {/* Quick visual comparison progress status bar */}
                <div className="space-y-1 pt-2">
                  <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest text-zinc-405 dark:text-zinc-500">
                    <span>Sprint Completion</span>
                    <span>
                      {reportData.todo + reportData.doing + reportData.done > 0
                        ? Math.round((reportData.done / (reportData.todo + reportData.doing + reportData.done)) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-[2px] border border-zinc-200 dark:border-none">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-300"
                      style={{
                        width: `${
                          reportData.todo + reportData.doing + reportData.done > 0
                            ? (reportData.done / (reportData.todo + reportData.doing + reportData.done)) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Footer buttons row */}
              <div className="mt-5 pt-4 border-t border-zinc-150 dark:border-zinc-800/80 flex justify-end gap-3 text-xs font-semibold">
                <button
                  onClick={() => setReportData(null)}
                  className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl text-center shadow-sm shadow-indigo-100 dark:shadow-none transition-all cursor-pointer"
                >
                  Close Metrics Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
