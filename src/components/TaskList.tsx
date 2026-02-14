import type { FC } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Task } from '../types/todo';
import TaskItem from './TaskItem';

interface TaskActions {
  onToggle: (id: string) => void;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onReorder: (activeId: string, overId: string) => void;
  onToggleCollapse: (id: string) => void;
}

interface SubTaskActions {
  onAdd: (taskId: string, text: string) => void;
  onToggle: (taskId: string, subId: string) => void;
  onUpdate: (taskId: string, subId: string, text: string) => void;
  onDelete: (taskId: string, subId: string) => void;
  onReorder: (taskId: string, activeId: string, overId: string) => void;
}

interface Props {
  tasks: Task[];
  taskActions: TaskActions;
  subTaskActions: SubTaskActions;
}

const TaskList: FC<Props> = ({ tasks, taskActions, subTaskActions }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const incompleteTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No tasks yet</p>
        <p className="text-sm mt-1">Add your first task above</p>
      </div>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    taskActions.onReorder(String(active.id), String(over.id));
  };

  return (
    <div className="flex flex-col gap-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={incompleteTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {incompleteTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              taskActions={taskActions}
              subTaskActions={subTaskActions}
            />
          ))}
        </SortableContext>
      </DndContext>

      {incompleteTasks.length > 0 && completedTasks.length > 0 && (
        <div className="flex items-center gap-3 py-2">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 uppercase tracking-wider">
            Completed ({completedTasks.length})
          </span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
      )}

      {completedTasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          taskActions={taskActions}
          subTaskActions={subTaskActions}
        />
      ))}
    </div>
  );
};

export default TaskList;
