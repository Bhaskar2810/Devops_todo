import { useState } from 'react';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import TaskBoard from '../components/TaskBoard';
import TaskFilters from '../components/TaskFilters';
import TaskModal from '../components/TaskModal';
import { useTodos } from '../hooks/useTodos';
import { getErrorMessage } from '../services/api';

function MyTasks() {
  const {
    todos,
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Tasks</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, filter, and organize all of your tasks.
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

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
          Loading tasks...
        </div>
      ) : todos.length === 0 ? (
        <EmptyState
          title={isFiltered ? 'No tasks match these filters' : 'Your task list is empty'}
          description={
            isFiltered
              ? 'Reset filters or try a different search term.'
              : 'Add a task to get started.'
          }
          actionLabel={isFiltered ? 'Clear Filters' : 'Add Task'}
          onAction={isFiltered ? resetFilters : openCreateModal}
        />
      ) : (
        <TaskBoard
          todos={todos}
          viewMode={viewMode}
          onToggleComplete={handleToggle}
          onStatusChange={handleStatusChange}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      )}

      <TaskModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
}

export default MyTasks;
