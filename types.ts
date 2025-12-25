
export enum TaskStatus {
  TODO = 'Bekliyor',
  IN_PROGRESS = 'Devam Ediyor',
  COMPLETED = 'Tamamlandı'
}

export enum TaskPriority {
  URGENT = 'Acil',
  HIGH = 'Yüksek',
  MEDIUM = 'Orta',
  LOW = 'Düşük'
}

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
  priority: TaskPriority;
  dueDate?: number;
  subtasks: SubTask[];
  projectId?: string;
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  summary?: string; 
  tags: string[];
  createdAt: number;
  isArchived?: boolean;
  reminderAt?: number;
  timerSeconds?: number;
  timerActive?: boolean;
  lastTimerDuration?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: 'active' | 'completed';
}

export interface UserStats {
  weeklyCompletionRate: number;
  activeTasks: number;
  ongoingProjects: number;
}
