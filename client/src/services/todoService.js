import api from './api';

export const getTodos = async (params = {}) => {
  const query = {};
  if (params.search?.trim()) query.search = params.search.trim();
  if (params.status && params.status !== 'All') query.status = params.status;
  if (params.priority && params.priority !== 'All') query.priority = params.priority;

  const { data } = await api.get('/todos', { params: query });
  return data;
};

export const getTodoStats = async () => {
  const { data } = await api.get('/todos/stats');
  return data;
};

export const createTodo = async (payload) => {
  const { data } = await api.post('/todos', payload);
  return data;
};

export const updateTodo = async (id, payload) => {
  const { data } = await api.put(`/todos/${id}`, payload);
  return data;
};

export const deleteTodo = async (id) => {
  const { data } = await api.delete(`/todos/${id}`);
  return data;
};
