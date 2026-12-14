const mongoose = require('mongoose');
const Todo = require('../models/Todo');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findOwnedTodo = async (todoId, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    res.status(400);
    throw new Error('Invalid task ID');
  }

  const todo = await Todo.findById(todoId);

  if (!todo) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (todo.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this task');
  }

  return todo;
};

// @desc    Get all tasks for the authenticated user (with search & filters)
// @route   GET /api/todos
// @access  Private
const getTodos = async (req, res, next) => {
  try {
    const { search, status, priority } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const todos = await Todo.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ todos });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get task statistics for the authenticated user
// @route   GET /api/todos/stats
// @access  Private
const getTodoStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [total, pending, inProgress, completed, highPriority] = await Promise.all([
      Todo.countDocuments({ user: userId }),
      Todo.countDocuments({ user: userId, status: 'Todo' }),
      Todo.countDocuments({ user: userId, status: 'In Progress' }),
      Todo.countDocuments({ user: userId, status: 'Completed' }),
      Todo.countDocuments({ user: userId, priority: 'High' }),
    ]);

    return res.status(200).json({
      stats: { total, pending, inProgress, completed, highPriority },
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/todos
// @access  Private
const createTodo = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      return next(new Error('Task title is required'));
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      user: req.user._id,
    });

    return res.status(201).json({ todo });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get a single task by ID
// @route   GET /api/todos/:id
// @access  Private
const getTodoById = async (req, res, next) => {
  try {
    const todo = await findOwnedTodo(req.params.id, req.user._id, res);
    return res.status(200).json({ todo });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/todos/:id
// @access  Private
const updateTodo = async (req, res, next) => {
  try {
    const todo = await findOwnedTodo(req.params.id, req.user._id, res);
    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        return next(new Error('Task title cannot be empty'));
      }
      todo.title = title.trim();
    }

    if (description !== undefined) {
      todo.description = description.trim();
    }

    if (status !== undefined) {
      todo.status = status;
    }

    if (priority !== undefined) {
      todo.priority = priority;
    }

    if (dueDate !== undefined) {
      todo.dueDate = dueDate || null;
    }

    const updatedTodo = await todo.save();
    return res.status(200).json({ todo: updatedTodo });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/todos/:id
// @access  Private
const deleteTodo = async (req, res, next) => {
  try {
    const todo = await findOwnedTodo(req.params.id, req.user._id, res);
    await todo.deleteOne();
    return res.status(200).json({ message: 'Task deleted successfully', id: todo._id });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getTodos,
  getTodoStats,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
};
