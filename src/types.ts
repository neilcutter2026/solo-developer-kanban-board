export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'todo' | 'doing' | 'done';

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  tags: string[];
  dueDate?: string; // Format: YYYY-MM-DD
  subtasks: SubTask[];
  createdAt: number;
}

export interface BoardSettings {
  wipLimitDoing: number;
  showWipLimitWarning: boolean;
  theme: 'light' | 'dark';
}

export interface FilterState {
  search: string;
  priority: Priority | 'all';
  tag: string | 'all';
  onlyOverdue: boolean;
}
