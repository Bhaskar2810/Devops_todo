import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import StatsCards from '../components/StatsCards';
import TaskBoard from '../components/TaskBoard';
import TaskFilters from '../components/TaskFilters';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../hooks/useAuth';
import { useTodos } from '../hooks/useTodos';
import { getErrorMessage } from '../services/api';

function Dashboard() {
  const { user } = useAuth();
  const {
    todos,
    stats,
    loading,
    filters,
    setFilters,
    resetFilters,
    addTask,
    editTask,
    toggleComplete,
    changeStatus,
    removeTask,
  } = useTodos();

  const [viewMode, setViewMode] = useState('list');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const isFiltered =
    Boolean(filters.search) || filters.status !== 'All' || filters.priority !== 'All';

  const displayedTodos = isFiltered ? todos : todos.slice(0, 6);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await editTask(editingTask._id, payload);
    } else {
      await addTask(payload);
    }
  };

  const handleDelete = async (id) => {
    try {
      await removeTask(id);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete task'));
    }
  };

  const handleToggle = async (todo) => {
    try {
      await toggleComplete(todo);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update task'));
    }
  };

  const handleStatusChange = async (todo, nextStatus) => {
    try {
      await changeStatus(todo, nextStatus);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here is an overview of your tasks and progress.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
        >
          + Add Task
        </button>
      </div>

      <StatsCards stats={stats} />

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {isFiltered ? `Matching Tasks (${todos.length})` : 'Recent Tasks'}
          </h2>
          {!isFiltered && todos.length > 6 && (
            <Link to="/tasks" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              View all ({todos.length})
            </Link>
          )}
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
            Loading your tasks...
          </div>
        ) : displayedTodos.length === 0 ? (
          <EmptyState
            title={isFiltered ? 'No matching tasks' : 'No tasks yet'}
            description={
              isFiltered
                ? 'Try adjusting your search or filter criteria.'
                : 'Create your first task to start tracking your work.'
            }
            actionLabel={isFiltered ? 'Clear Filters' : 'Create Task'}
            onAction={isFiltered ? resetFilters : openCreateModal}
          />
        ) : (
          <TaskBoard
            todos={displayedTodos}
            viewMode={viewMode}
            onToggleComplete={handleToggle}
            onStatusChange={handleStatusChange}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        )}
      </section>

      <TaskModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
}

export default Dashboard;
