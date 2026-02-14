import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Task, SubTask, TodoData } from '../types/todo';

export function useTodos() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('todo-tasks', []);

  // --- Task operations ---

  const addTask = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      subtasks: [],
      collapsed: false,
      createdAt: Date.now(),
    };
    setTasks(prev => {
      const incomplete = prev.filter(t => !t.completed);
      const completed = prev.filter(t => t.completed);
      return [newTask, ...incomplete, ...completed];
    });
  }, [setTasks]);

  const updateTask = useCallback((id: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, text: trimmed } : t)));
  }, [setTasks]);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, [setTasks]);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const task = prev.find(t => t.id === id);
      if (!task) return prev;

      const toggled = { ...task, completed: !task.completed };
      const rest = prev.filter(t => t.id !== id);
      const incomplete = rest.filter(t => !t.completed);
      const completed = rest.filter(t => t.completed);

      if (toggled.completed) {
        return [...incomplete, toggled, ...completed];
      } else {
        return [...incomplete, toggled, ...completed];
      }
    });
  }, [setTasks]);

  const reorderTasks = useCallback((activeId: string, overId: string) => {
    setTasks(prev => {
      const oldIndex = prev.findIndex(t => t.id === activeId);
      const newIndex = prev.findIndex(t => t.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;
      if (prev[oldIndex].completed !== prev[newIndex].completed) return prev;

      const next = [...prev];
      const [moved] = next.splice(oldIndex, 1);
      next.splice(newIndex, 0, moved);
      return next;
    });
  }, [setTasks]);

  const toggleCollapse = useCallback((id: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, collapsed: !t.collapsed } : t)));
  }, [setTasks]);

  // --- Subtask operations ---

  const addSubTask = useCallback((taskId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newSub: SubTask = {
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== taskId) return t;
        const incSubs = t.subtasks.filter(s => !s.completed);
        const compSubs = t.subtasks.filter(s => s.completed);
        return { ...t, subtasks: [...incSubs, newSub, ...compSubs] };
      }),
    );
  }, [setTasks]);

  const updateSubTask = useCallback((taskId: string, subId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.map(s => (s.id === subId ? { ...s, text: trimmed } : s)) }
          : t,
      ),
    );
  }, [setTasks]);

  const deleteSubTask = useCallback((taskId: string, subId: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId ? { ...t, subtasks: t.subtasks.filter(s => s.id !== subId) } : t,
      ),
    );
  }, [setTasks]);

  const toggleSubTask = useCallback((taskId: string, subId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== taskId) return t;
        const sub = t.subtasks.find(s => s.id === subId);
        if (!sub) return t;

        const toggled = { ...sub, completed: !sub.completed };
        const rest = t.subtasks.filter(s => s.id !== subId);
        const incSubs = rest.filter(s => !s.completed);
        const compSubs = rest.filter(s => s.completed);

        if (toggled.completed) {
          return { ...t, subtasks: [...incSubs, toggled, ...compSubs] };
        } else {
          return { ...t, subtasks: [...incSubs, toggled, ...compSubs] };
        }
      }),
    );
  }, [setTasks]);

  const reorderSubTasks = useCallback((taskId: string, activeId: string, overId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== taskId) return t;
        const oldIndex = t.subtasks.findIndex(s => s.id === activeId);
        const newIndex = t.subtasks.findIndex(s => s.id === overId);
        if (oldIndex === -1 || newIndex === -1) return t;
        if (t.subtasks[oldIndex].completed !== t.subtasks[newIndex].completed) return t;

        const next = [...t.subtasks];
        const [moved] = next.splice(oldIndex, 1);
        next.splice(newIndex, 0, moved);
        return { ...t, subtasks: next };
      }),
    );
  }, [setTasks]);

  // --- Import / Export ---

  const exportData = useCallback(() => {
    const data: TodoData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tasks]);

  const importData = useCallback((data: TodoData) => {
    if (!data || !Array.isArray(data.tasks)) {
      throw new Error('Invalid file format');
    }
    const validated = data.tasks.map(task => ({
      id: task.id || crypto.randomUUID(),
      text: task.text || '',
      completed: Boolean(task.completed),
      collapsed: Boolean(task.collapsed),
      createdAt: task.createdAt || Date.now(),
      subtasks: Array.isArray(task.subtasks)
        ? task.subtasks.map(sub => ({
            id: sub.id || crypto.randomUUID(),
            text: sub.text || '',
            completed: Boolean(sub.completed),
            createdAt: sub.createdAt || Date.now(),
          }))
        : [],
    }));
    setTasks(validated);
  }, [setTasks]);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    reorderTasks,
    toggleCollapse,
    addSubTask,
    updateSubTask,
    deleteSubTask,
    toggleSubTask,
    reorderSubTasks,
    exportData,
    importData,
  };
}
