import { Task } from './types';

export const DEFAULT_TAGS = [
  'Frontend',
  'Backend',
  'Bug',
  'Feature',
  'Design',
  'Database',
  'Setup',
  'Docs',
  'Testing'
];

export const PRIORITY_COLORS = {
  low: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200/60 dark:border-emerald-900/40',
    indicator: 'bg-emerald-500'
  },
  medium: {
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200/60 dark:border-amber-900/40',
    indicator: 'bg-amber-500'
  },
  high: {
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-200/60 dark:border-rose-900/40',
    indicator: 'bg-rose-500'
  }
};

export const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  Frontend: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300' },
  Backend: { bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300' },
  Bug: { bg: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-300' },
  Feature: { bg: 'bg-indigo-50 dark:bg-indigo-950/40', text: 'text-indigo-700 dark:text-indigo-300' },
  Design: { bg: 'bg-pink-50 dark:bg-pink-950/40', text: 'text-pink-700 dark:text-pink-300' },
  Database: { bg: 'bg-cyan-50 dark:bg-cyan-950/40', text: 'text-cyan-700 dark:text-cyan-300' },
  Setup: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300' },
  Docs: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300' },
  Testing: { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300' }
};

// Generates an elegant initial list of mock tasks
export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Setup React v19 workspace & install assets',
    description: 'Establish initial Vite configurations, configure `@import "tailwindcss"` with theme-level fonts, and coordinate initial asset directory targets.',
    status: 'done',
    priority: 'medium',
    tags: ['Setup', 'Frontend'],
    dueDate: '2026-05-18', // completed on-time
    subtasks: [
      { id: 'sub-1-1', title: 'Install React & standard dev-dependencies', isCompleted: true },
      { id: 'sub-1-2', title: 'Verify build script and Tailwind V4 bindings', isCompleted: true }
    ],
    createdAt: Date.now() - 3 * 24 * 3600 * 1000
  },
  {
    id: 'task-2',
    title: 'Design visual grid and component layouts',
    description: 'Develop a highly-focused minimalism mockup with off-white cards and responsive status grids.',
    status: 'doing',
    priority: 'high',
    tags: ['Design'],
    dueDate: '2026-05-19', // Overdue since May 19th (current time is May 20th!)
    subtasks: [
      { id: 'sub-2-1', title: 'Define dark mode / light mode neutral palette', isCompleted: true },
      { id: 'sub-2-2', title: 'Incorporate responsive card column constraints', isCompleted: false },
      { id: 'sub-2-3', title: 'Check WCAG color contrast on dark backgrounds', isCompleted: false }
    ],
    createdAt: Date.now() - 2 * 24 * 3600 * 1000
  },
  {
    id: 'task-3',
    title: 'Implement dynamic drag & drop API handlers',
    description: 'Ensure native HTML5 Drag and Drop triggers direct state transactions and coordinates transition visual effects.',
    status: 'doing',
    priority: 'high',
    tags: ['Frontend', 'Feature'],
    dueDate: '2026-05-21', // Due tomorrow
    subtasks: [
      { id: 'sub-3-1', title: 'Add onDragStart and onDragOver definitions', isCompleted: true },
      { id: 'sub-3-2', title: 'Trigger visual state outlines when hovering columns', isCompleted: false },
      { id: 'sub-3-3', title: 'Calculate progress bar indicators real-time', isCompleted: false }
    ],
    createdAt: Date.now() - 1 * 24 * 3600 * 1000
  },
  {
    id: 'task-4',
    title: 'Write custom local storage synchronization utilities',
    description: 'Sync state changes automatically to client localStorage and check and restore state boundaries upon cold initiation.',
    status: 'todo',
    priority: 'medium',
    tags: ['Feature', 'Backend'],
    dueDate: '2026-05-23', // Upcoming
    subtasks: [
      { id: 'sub-4-1', title: 'Draft JSON Marshaller & error boundaries', isCompleted: false },
      { id: 'sub-4-2', title: 'Validate fallback mechanisms', isCompleted: false }
    ],
    createdAt: Date.now() - 12 * 3600 * 1000
  },
  {
    id: 'task-5',
    title: 'Write unit tests for column transitions',
    description: 'Confirm tasks with many checklists transitions states faithfully across status boundaries.',
    status: 'todo',
    priority: 'low',
    tags: ['Testing'],
    dueDate: '2026-05-27',
    subtasks: [],
    createdAt: Date.now()
  }
];
