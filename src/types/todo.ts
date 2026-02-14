export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  subtasks: SubTask[];
  collapsed: boolean;
  createdAt: number;
}

export interface TodoData {
  version: 1;
  exportedAt: string;
  tasks: Task[];
}
