import { FilterState, Priority, BoardSettings } from '../types';
import ThemeToggle from './ThemeToggle';
import { Plus, Search, Calendar, Settings, AlertCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  doneCount: number;
  totalCount: number;
  filterState: FilterState;
  onFilterChange: (filters: FilterState) => void;
  availableTags: string[];
  settings: BoardSettings;
  onSettingsChange: (settings: BoardSettings) => void;
  onAddTaskClick: () => void;
}

export default function Header({
  theme,
  onThemeChange,
  doneCount,
  totalCount,
  filterState,
  onFilterChange,
  availableTags,
  settings,
  onSettingsChange,
  onAddTaskClick
}: HeaderProps) {
  const [showSettings, setShowSettings] = useState(false);

  // Calculate dynamic completion percentage
  const completionPercent = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

  // Manage individual filter overrides
  const setFilterValue = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFilterChange({
      ...filterState,
      [key]: value
    });
  };

  return (
    <header className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 sticky top-0 z-40 px-6 py-4 backdrop-blur-md select-none transition-colors">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Top Branding Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 font-sans">
                  VibeKanban
                </h1>
                <span className="text-[10px] uppercase tracking-widest font-extrabold px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-mono">
                  v1.0
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                The minimalist solo developer workspace environment.
              </p>
            </div>
          </div>

          {/* Quick Action Block: WIP configuration button, Theme toggle, New Task triggers */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            {/* Settings toggler */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`relative flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 hover:bg-zinc-50 dark:hover:bg-zinc-805 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer ${
                showSettings ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-indigo-200/60' : ''
              }`}
              title="Board Settings"
              aria-label="Toggle configuration popover"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Dark/Light mode component */}
            <ThemeToggle theme={theme} onChange={onThemeChange} />

            {/* Main CTA: Add task dialog */}
            <button
              id="new-task-cta"
              onClick={onAddTaskClick}
              className="flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/15 hover:shadow-indigo-500/25 transition-all text-center cursor-pointer select-none"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Task</span>
            </button>
          </div>
        </div>

        {/* Persistent Board Settings Panel (Collapsible) */}
        {showSettings && (
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/25 border border-zinc-200/60 dark:border-zinc-805/40 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-150">
            {/* WIP configuration */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="wip-limit-input" className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Doing Column Focus Limit (WIP)
                </label>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {settings.wipLimitDoing} Active Focus Tasks
                </span>
              </div>
              <div className="flex items-center gap-4">
                <input
                  id="wip-limit-input"
                  type="range"
                  min="1"
                  max="10"
                  value={settings.wipLimitDoing}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, wipLimitDoing: parseInt(e.target.value) })
                  }
                  className="flex-grow h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-650 dark:text-zinc-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showWipLimitWarning}
                    onChange={(e) =>
                      onSettingsChange({ ...settings, showWipLimitWarning: e.target.checked })
                    }
                    className="rounded border-zinc-300 dark:border-zinc-700 text-indigo-500 focus:ring-indigo-400 h-3.5 w-3.5 cursor-pointer dark:bg-slate-900"
                  />
                  <span>Show Warn Indicators</span>
                </label>
              </div>
            </div>

            {/* Environment Metrics Description / Meta info */}
            <div className="flex flex-col justify-center text-xs text-zinc-450 leading-relaxed border-t md:border-t-0 md:border-l border-zinc-200 dark:border-zinc-800/80 pt-3 md:pt-0 md:pl-4">
              <p className="font-semibold text-zinc-650 dark:text-zinc-305">💡 Solo Dev Maximizing Focus:</p>
              <p className="mt-0.5">
                The Work In Progress (WIP) limit visually prevents multi-tasking and prompt overloading. Ensure Doing cards stay within focus limits to maintain stable velocity.
              </p>
            </div>
          </div>
        )}

        {/* Global Progress Metrics (PRD 3.3 formula completed) */}
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 bg-zinc-50/50 dark:bg-zinc-950/10 p-3.5 rounded-2xl border border-zinc-100 dark:border-zinc-900/60 animate-in fade-in duration-200">
          <div className="md:col-span-3 flex items-center justify-between md:justify-start gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              BOARD PERFORMANCE
            </span>
            <span className="text-sm font-mono font-extrabold text-zinc-800 dark:text-zinc-200">
              {doneCount}/{totalCount} Completed ({Math.round(completionPercent)}%)
            </span>
          </div>

          <div className="md:col-span-9 flex items-center gap-3 w-full">
            {/* Visual dynamic gauge / bar */}
            <div className="flex-1 h-3.5 bg-zinc-150 dark:bg-zinc-800 rounded-full overflow-hidden shadow-inner p-[2px]">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Grid Filters Control Room */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Text/title search bar input */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter tasks by name or text..."
              value={filterState.search}
              onChange={(e) => setFilterValue('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all font-medium"
            />
          </div>

          {/* Selector - Priorities */}
          <div className="md:col-span-3">
            <select
              value={filterState.priority}
              onChange={(e) => setFilterValue('priority', e.target.value as Priority | 'all')}
              className="w-full px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:outline-none cursor-pointer font-medium"
            >
              <option value="all">⚡ All Priorities</option>
              <option value="low">🟢 Low Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="high">🔴 High Priority</option>
            </select>
          </div>

          {/* Selector - Custom applied tags */}
          <div className="md:col-span-3">
            <select
              value={filterState.tag}
              onChange={(e) => setFilterValue('tag', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:outline-none cursor-pointer font-medium capitalize"
            >
              <option value="all">🏷️ All Labels</option>
              {availableTags.map((t) => (
                <option key={t} value={t}>
                  🏷️ {t}
                </option>
              ))}
            </select>
          </div>

          {/* Toggle - Overdues only */}
          <div className="md:col-span-2">
            <button
              onClick={() => setFilterValue('onlyOverdue', !filterState.onlyOverdue)}
              className={`w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                filterState.onlyOverdue
                  ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-white/50 dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Overdue Only</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
