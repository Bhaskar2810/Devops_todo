import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '../services/api';
import {
  createTodo,
  deleteTodo,
  getTodos,
  getTodoStats,
  updateTodo,
} from '../services/todoService';

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  highPriority: 0,
};

export function useTodos(initialFilters = {}) {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    status: initialFilters.status || 'All',
    priority: initialFilters.priority || 'All',
  });

  const fetchAll = useCallback(async (activeFilters) => {
    try {
      const [todosData, statsData] = await Promise.all([
        getTodos(activeFilters),
        getTodoStats(),
      ]);
      setTodos(todosData.todos);
      setStats(statsData.stats);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAll(filters);
    }, filters.search ? 250 : 0);

    return () => clearTimeout(timer);
  }, [filters, fetchAll]);

  const refresh = () => fetchAll(filters);

  const addTask = async (payload) => {
    const data = await createTodo(payload);
    toast.success('Task created');
    await refresh();
    return data.todo;
  };

  const editTask = async (id, payload) => {
    const data = await updateTodo(id, payload);
    toast.success('Task updated');
    await refresh();
    return data.todo;
  };

  const toggleComplete = async (todo) => {
    const nextStatus = todo.status === 'Completed' ? 'Todo' : 'Completed';
    await updateTodo(todo._id, { status: nextStatus });
    toast.success(`Task marked as ${nextStatus}`);
    await refresh();
  };

  const changeStatus = async (todo, nextStatus) => {
    if (todo.status === nextStatus) return;
    await updateTodo(todo._id, { status: nextStatus });
    toast.success(`Status updated to ${nextStatus}`);
    await refresh();
  };

  const removeTask = async (id) => {
    await deleteTodo(id);
    toast.success('Task deleted');
    await refresh();
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: initialFilters.status || 'All',
      priority: 'All',
    });
  };

  return {
    todos,
    stats,
    loading,
    filters,
    setFilters,
    resetFilters,
    refresh,
    addTask,
    editTask,
    toggleComplete,
    changeStatus,
    removeTask,
  };
}
