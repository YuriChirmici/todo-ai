import { useState, type FC } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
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
import SubTaskItem from './SubTaskItem';
import SubTaskForm from './SubTaskForm';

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
  task: Task;
  taskActions: TaskActions;
  subTaskActions: SubTaskActions;
}

const TaskItem: FC<Props> = ({ task, taskActions, subTaskActions }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: task.completed });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const completedSubCount = task.subtasks.filter(s => s.completed).length;
  const totalSubCount = task.subtasks.length;
  const incompleteSubtasks = task.subtasks.filter(s => !s.completed);

  const handleSave = () => {
    const trimmed = editText.trim();
    if (trimmed) {
      taskActions.onUpdate(task.id, trimmed);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditText(task.text);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  const handleDelete = () => {
    if (task.subtasks.length > 0) {
      if (!confirm('Delete task with all subtasks?')) return;
    }
    taskActions.onDelete(task.id);
  };

  const handleSubDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    subTaskActions.onReorder(task.id, String(active.id), String(over.id));
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg shadow-sm border p-4 ${
        task.completed ? 'border-gray-200 opacity-60' : 'border-gray-200'
      } ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      {/* Task header row */}
      <div className="flex items-center gap-3 group">
        {/* Drag handle */}
        {!task.completed && (
          <button
            {...attributes}
            {...listeners}
            className="p-1 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to reorder"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 5A.75.75 0 012.75 9h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 9.75zm0 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
            </svg>
          </button>
        )}

        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => taskActions.onToggle(task.id)}
          className="size-5 shrink-0 accent-blue-600 cursor-pointer"
        />

        {isEditing ? (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <input
              type="text"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              className="flex-1 min-w-0 border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSave}
              className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="text-sm px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <span
              className={`flex-1 min-w-0 break-words ${
                task.completed ? 'line-through text-gray-400' : 'text-gray-900 font-medium'
              }`}
            >
              {task.text}
            </span>

            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => { setEditText(task.text); setIsEditing(true); }}
                className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100"
                title="Edit"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
                </svg>
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100"
                title="Delete"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Subtasks section - expanded */}
      {!task.collapsed && (totalSubCount > 0 || !task.completed) && (
        <div className="mt-2">
          {totalSubCount > 0 && (
            <button
              onClick={() => taskActions.onToggleCollapse(task.id)}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-4 transition-transform rotate-90"
              >
                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
              </svg>
              Subtasks ({completedSubCount}/{totalSubCount})
            </button>
          )}

          <div className="ml-4 border-l-2 border-gray-200 pl-4">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSubDragEnd}>
              <SortableContext items={incompleteSubtasks.map(s => s.id)} strategy={verticalListSortingStrategy}>
                {incompleteSubtasks.map(sub => (
                  <SubTaskItem
                    key={sub.id}
                    subtask={sub}
                    onToggle={() => subTaskActions.onToggle(task.id, sub.id)}
                    onUpdate={(text) => subTaskActions.onUpdate(task.id, sub.id, text)}
                    onDelete={() => subTaskActions.onDelete(task.id, sub.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {/* Completed subtasks (not draggable) */}
            {task.subtasks.filter(s => s.completed).map(sub => (
              <SubTaskItem
                key={sub.id}
                subtask={sub}
                onToggle={() => subTaskActions.onToggle(task.id, sub.id)}
                onUpdate={(text) => subTaskActions.onUpdate(task.id, sub.id, text)}
                onDelete={() => subTaskActions.onDelete(task.id, sub.id)}
              />
            ))}

            {!task.completed && (
              <SubTaskForm onAdd={(text) => subTaskActions.onAdd(task.id, text)} />
            )}
          </div>
        </div>
      )}

      {/* Collapsed state - show toggle to expand */}
      {task.collapsed && totalSubCount > 0 && (
        <div className="mt-2">
          <button
            onClick={() => taskActions.onToggleCollapse(task.id)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="size-4 transition-transform"
            >
              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
            </svg>
            Subtasks ({completedSubCount}/{totalSubCount})
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
