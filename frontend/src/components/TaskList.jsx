// Renders the list of tasks. Stateless — it just displays what it's given
// and calls back up to the parent (App) when the user interacts.
export default function TaskList({ tasks, onToggle, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty-state">No tasks yet — add one above.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task._id} className={task.completed ? "completed" : ""}>
          <label>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggle(task)}
            />
            <div className="task-text">
              <span className="task-title">{task.title}</span>
              {task.description && (
                <span className="task-description">{task.description}</span>
              )}
            </div>
          </label>
          <button
            className="delete-btn"
            onClick={() => onDelete(task._id)}
            aria-label={`Delete ${task.title}`}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
