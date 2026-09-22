import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import { getTasks, createTask, updateTask, deleteTask } from "./api";
import "./index.css";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load tasks once when the component first mounts.
  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      const data = await getTasks();
      setTasks(data);
      setError(null);
    } catch (err) {
      setError("Could not reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(taskData) {
    const newTask = await createTask(taskData);
    // Prepend so the newest task appears first, matching the backend's sort order.
    setTasks((prev) => [newTask, ...prev]);
  }

  async function handleToggle(task) {
    const updated = await updateTask(task._id, { completed: !task.completed });
    setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  }

  async function handleDelete(id) {
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  }

  return (
    <div className="app">
      <header>
        <h1>Task Manager</h1>
        <p className="subtitle">A minimal MERN CRUD app</p>
      </header>

      <TaskForm onAdd={handleAdd} />

      {error && <p className="error-banner">{error}</p>}
      {loading ? (
        <p className="empty-state">Loading tasks…</p>
      ) : (
        <TaskList tasks={tasks} onToggle={handleToggle} onDelete={handleDelete} />
      )}
    </div>
  );
}
