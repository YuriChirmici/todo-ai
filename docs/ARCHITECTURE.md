# Todo App — Architecture & Context

## Stack

- **Vite 7** + **React 19** + **TypeScript 5.9**
- **Tailwind CSS v4** (via `@tailwindcss/vite` plugin, no `tailwind.config.js`)
- **@dnd-kit** (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`) for drag & drop
- **localStorage** for persistence (key: `todo-tasks`)
- No routing, no state management libraries — single-page app with a custom hook

## Project Structure

```
src/
├── main.tsx                  # Entry point — renders <App /> into #root
├── App.tsx                   # Root component — wires useTodos() to component tree
├── index.css                 # Tailwind entry (@import "tailwindcss")
│
├── types/
│   └── todo.ts               # Data model: Task, SubTask, TodoData interfaces
│
├── hooks/
│   ├── useLocalStorage.ts    # Generic hook: syncs state ↔ localStorage
│   └── useTodos.ts           # All business logic: CRUD, reorder, toggle, import/export
│
└── components/
    ├── Header.tsx            # Title "Task List" + Export/Import buttons
    ├── TaskForm.tsx          # Input + "Add" button for creating tasks
    ├── TaskList.tsx          # Renders incomplete tasks (with DndContext) + separator + completed tasks
    ├── TaskItem.tsx          # Task card: checkbox, text, edit/delete, drag handle, subtask section
    ├── SubTaskForm.tsx       # Inline input for adding subtasks
    └── SubTaskItem.tsx       # Subtask row: checkbox, text, edit/delete, drag handle
```

## Data Model

```typescript
interface SubTask {
  id: string;          // crypto.randomUUID()
  text: string;
  completed: boolean;
  createdAt: number;   // Date.now()
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  subtasks: SubTask[];
  collapsed: boolean;  // whether subtask section is hidden
  createdAt: number;
}

interface TodoData {       // used for import/export JSON
  version: 1;
  exportedAt: string;     // ISO date
  tasks: Task[];
}
```

**Ordering:** Array position = display order. No separate `order` field.
Completed items are always at the end of the array (tasks and subtasks independently).

## State Management

All state lives in `useTodos()` hook (src/hooks/useTodos.ts).
It uses `useLocalStorage<Task[]>('todo-tasks', [])` internally.

### Available actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `addTask` | `(text: string) => void` | Adds to start of incomplete tasks |
| `updateTask` | `(id, text) => void` | Updates task text |
| `deleteTask` | `(id) => void` | Removes task and all subtasks |
| `toggleTask` | `(id) => void` | Toggles completed; moves to correct section |
| `reorderTasks` | `(activeId, overId) => void` | Drag & drop reorder (within same completion group) |
| `toggleCollapse` | `(id) => void` | Show/hide subtask section |
| `addSubTask` | `(taskId, text) => void` | Adds subtask before completed subtasks |
| `updateSubTask` | `(taskId, subId, text) => void` | Updates subtask text |
| `deleteSubTask` | `(taskId, subId) => void` | Removes subtask |
| `toggleSubTask` | `(taskId, subId) => void` | Toggles subtask completed |
| `reorderSubTasks` | `(taskId, activeId, overId) => void` | Drag & drop reorder subtasks |
| `exportData` | `() => void` | Downloads JSON file |
| `importData` | `(data: TodoData) => void` | Replaces all tasks from JSON |

## Component Architecture

```
App
 ├─ Header (onExport, onImport)
 ├─ TaskForm (onAdd)
 └─ TaskList (tasks, taskActions, subTaskActions)
     └─ TaskItem (per task — sortable via @dnd-kit)
         ├─ SubTaskItem (per subtask — sortable via @dnd-kit)
         └─ SubTaskForm (inline add subtask)
```

### Prop passing pattern

Actions are grouped into two objects to reduce prop count:

```typescript
const taskActions = {
  onToggle, onUpdate, onDelete, onReorder, onToggleCollapse
};
const subTaskActions = {
  onAdd, onToggle, onUpdate, onDelete, onReorder
};
```

## Drag & Drop

- **Library:** @dnd-kit (sortable preset)
- **Tasks:** `DndContext` + `SortableContext` wraps incomplete tasks in `TaskList.tsx`. Completed tasks are rendered outside the sortable context (not draggable).
- **Subtasks:** Each `TaskItem` has its own nested `DndContext` + `SortableContext` for its incomplete subtasks. Completed subtasks are not draggable.
- **Drag handle:** Both `TaskItem` and `SubTaskItem` use `useSortable()` with a dedicated grip icon as the drag handle (via `{...attributes} {...listeners}` on the button).
- **Activation constraint:** `PointerSensor` with `distance: 5` to avoid accidental drags on click.

## Persistence

- **Hook:** `useLocalStorage<T>(key, initialValue)` in src/hooks/useLocalStorage.ts
- **Mechanism:** `useState` initialized from `localStorage.getItem(key)`, synced via `useEffect` on every state change
- **Key:** `todo-tasks`
- **Format:** JSON-serialized `Task[]`

## Import / Export

- **Export:** Creates a `Blob` with `TodoData` JSON, triggers download as `todo-export-YYYY-MM-DD.json`
- **Import:** `<input type="file" accept=".json">` in Header, reads via `FileReader`, validates structure, replaces all tasks
- **Validation:** Ensures `data.tasks` is array, fills missing fields with defaults, generates new IDs if missing

## UI Details

- **Language:** English
- **Layout:** Centered (`max-w-2xl mx-auto`), light gray background
- **Task cards:** White background, rounded corners, subtle shadow and border
- **Completed tasks:** `opacity-60`, `line-through` text, separated by a labeled divider
- **Subtask area:** Indented with `ml-4 border-l-2 border-gray-200 pl-4`
- **Action buttons:** Hidden by default, appear on hover (`opacity-0 group-hover:opacity-100`)
- **Collapse toggle:** Chevron icon + "Subtasks (completed/total)" counter
- **Edit mode:** Inline — replaces text with input + Save/Cancel buttons. Enter to save, Escape to cancel.
- **Delete confirmation:** `confirm()` dialog only for tasks that have subtasks

## Scripts

```bash
npm run dev       # Start Vite dev server
npm run build     # TypeScript check + production build
npm run preview   # Preview production build
npm run lint      # ESLint
```
