const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_STYLES = {
  Todo: 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-indigo-50 text-indigo-700',
  Completed: 'bg-emerald-50 text-emerald-700',
};

const formatDate = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'Completed') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dueDate);
  target.setHours(0, 0, 0, 0);
  return target < today;
};

function TaskCard({ todo, onToggleComplete, onStatusChange, onEdit, onDelete }) {
  const formattedDue = formatDate(todo.dueDate);
  const overdue = isOverdue(todo.dueDate, todo.status);
  const isCompleted = todo.status === 'Completed';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <button
              type="button"
              onClick={() => onToggleComplete(todo)}
              aria-label={isCompleted ? `Reopen ${todo.title}` : `Complete ${todo.title}`}
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                isCompleted
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'
              }`}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </button>

            <h3
              className={`text-sm font-semibold leading-snug ${
                isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
              }`}
            >
              {todo.title}
            </h3>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              PRIORITY_STYLES[todo.priority] || PRIORITY_STYLES.Medium
            }`}
          >
            {todo.priority}
          </span>
        </div>

        {todo.description && (
          <p className="mt-2 line-clamp-2 pl-7 text-xs leading-relaxed text-slate-600">
            {todo.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Change status for ${todo.title}`}
            value={todo.status}
            onChange={(e) => onStatusChange(todo, e.target.value)}
            className={`rounded-md px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              STATUS_STYLES[todo.status] || STATUS_STYLES.Todo
            }`}
          >
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {formattedDue && (
            <span
              className={`text-xs font-medium ${
                overdue ? 'text-rose-600' : 'text-slate-500'
              }`}
            >
              {overdue ? 'Overdue: ' : 'Due '}
              {formattedDue}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(todo)}
            className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(todo._id)}
            className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
