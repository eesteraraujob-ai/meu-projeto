export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  ownerUid: string;
  title: string;
  description: string;
  startDate: string | null;
  startTime: string | null;
  dueDate: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DeletedTask extends Task {
  deletedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  startDate?: string | null;
  startTime?: string | null;
  dueDate?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
}
