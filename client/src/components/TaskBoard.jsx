import TaskCard from './TaskCard';

const COLUMNS = [
  { key: 'Todo', title: 'Todo', dot: 'bg-slate-400' },
  { key: 'In Progress', title: 'In Progress', dot: 'bg-amber-500' },
  { key: 'Completed', title: 'Completed', dot: 'bg-emerald-500' },
];

function TaskBoard({ todos, viewMode, onToggleComplete, onStatusChange, onEdit, onDelete }) {
  if (viewMode === 'board') {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = todos.filter((t) => t.status === col.key);
          return (
            <div
              key={col.key}
              className="flex flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                  <h3 className="text-sm font-semibold text-slate-800">{col.title}</h3>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-xs text-slate-400">
                    No tasks in {col.title}
                  </p>
                ) : (
                  items.map((todo) => (
                    <TaskCard
                      key={todo._id}
                      todo={todo}
                      onToggleComplete={onToggleComplete}
                      onStatusChange={onStatusChange}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {todos.map((todo) => (
        <TaskCard
          key={todo._id}
          todo={todo}
          onToggleComplete={onToggleComplete}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default TaskBoard;
