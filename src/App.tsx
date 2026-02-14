import { useTodos } from './hooks/useTodos';
import Header from './components/Header';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

function App() {
  const todos = useTodos();

  const taskActions = {
    onToggle: todos.toggleTask,
    onUpdate: todos.updateTask,
    onDelete: todos.deleteTask,
    onReorder: todos.reorderTasks,
    onToggleCollapse: todos.toggleCollapse,
  };

  const subTaskActions = {
    onAdd: todos.addSubTask,
    onToggle: todos.toggleSubTask,
    onUpdate: todos.updateSubTask,
    onDelete: todos.deleteSubTask,
    onReorder: todos.reorderSubTasks,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-8 px-4">
        <Header onExport={todos.exportData} onImport={todos.importData} />
        <TaskForm onAdd={todos.addTask} />
        <TaskList
          tasks={todos.tasks}
          taskActions={taskActions}
          subTaskActions={subTaskActions}
        />
      </div>
    </div>
  );
}

export default App;
