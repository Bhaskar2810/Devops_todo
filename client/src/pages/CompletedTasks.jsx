import { useState } from 'react';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import TaskBoard from '../components/TaskBoard';
import TaskFilters from '../components/TaskFilters';
import TaskModal from '../components/TaskModal';
import { useTodos } from '../hooks/useTodos';
import { getErrorMessage } from '../services/api';

function CompletedTasks() {
  const {
    todos,
    loading,
    filters,
    setFilters,
    resetFilters,
    editTask,
    toggleComplete,
    changeStatus,
    removeTask,
  } = useTodos({ status: 'Completed' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Completed Tasks</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review finished work, reopen tasks, or clean up old items.
        </p>
      </div>

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        hideStatusFilter
      />

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
          Loading completed tasks...
        </div>
      ) : todos.length === 0 ? (
        <EmptyState
          title="No completed tasks"
          description="Tasks you mark as completed will appear here."
          actionLabel={filters.search || filters.priority !== 'All' ? 'Clear Filters' : undefined}
          onAction={filters.search || filters.priority !== 'All' ? resetFilters : undefined}
        />
      ) : (
        <TaskBoard
          todos={todos}
          viewMode="list"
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
        onSave={(payload) => editTask(editingTask._id, payload)}
      />
    </div>
  );
}

export default CompletedTasks;
