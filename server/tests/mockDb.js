const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

function createMockDb() {
  const users = [];
  const todos = [];

  const withSelect = (result) => ({
    select: () => Promise.resolve(result),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  });

  const attachUserMethods = (record) => {
    if (!record) return null;
    return {
      ...record,
      matchPassword: (enteredPassword) => bcrypt.compare(enteredPassword, record.password),
    };
  };

  const attachTodoMethods = (record) => {
    if (!record) return null;
    const doc = {
      ...record,
      save: async () => {
        const validStatuses = ['Todo', 'In Progress', 'Completed'];
        const validPriorities = ['Low', 'Medium', 'High'];
        if (!validStatuses.includes(doc.status)) {
          const err = new Error('Status must be Todo, In Progress, or Completed');
          err.name = 'ValidationError';
          err.errors = { status: { message: err.message } };
          throw err;
        }
        if (!validPriorities.includes(doc.priority)) {
          const err = new Error('Priority must be Low, Medium, or High');
          err.name = 'ValidationError';
          err.errors = { priority: { message: err.message } };
          throw err;
        }
        doc.updatedAt = new Date();
        const idx = todos.findIndex((t) => t._id.toString() === doc._id.toString());
        if (idx !== -1) {
          todos[idx] = { ...doc };
        }
        return doc;
      },
      deleteOne: async () => {
        const idx = todos.findIndex((t) => t._id.toString() === doc._id.toString());
        if (idx !== -1) todos.splice(idx, 1);
      },
    };
    return doc;
  };

  const matchesTodoFilter = (item, filter = {}) => {
    if (filter.user && item.user.toString() !== filter.user.toString()) return false;
    if (filter.status && item.status !== filter.status) return false;
    if (filter.priority && item.priority !== filter.priority) return false;
    if (filter.title && filter.title.$regex) {
      const regex = new RegExp(filter.title.$regex, filter.title.$options || '');
      if (!regex.test(item.title)) return false;
    }
    return true;
  };

  const UserModel = {
    findOne: ({ email }) => {
      const found = users.find((u) => u.email === email);
      return withSelect(attachUserMethods(found));
    },
    findById: (id) => {
      const found = users.find((u) => u._id.toString() === String(id));
      if (!found) return withSelect(null);
      const { password: _pw, ...safeUser } = found;
      return withSelect(safeUser);
    },
    create: async ({ name, email, password }) => {
      const hashedPassword = await bcrypt.hash(password, 10);
      const record = {
        _id: new mongoose.Types.ObjectId(),
        name,
        email,
        password: hashedPassword,
        createdAt: new Date(),
      };
      users.push(record);
      return attachUserMethods(record);
    },
  };

  const TodoModel = {
    find: (filter = {}) => {
      const matched = todos.filter((t) => matchesTodoFilter(t, filter));
      return {
        sort: () =>
          Promise.resolve(
            [...matched].sort((a, b) => b.createdAt - a.createdAt).map(attachTodoMethods)
          ),
      };
    },
    countDocuments: async (filter = {}) =>
      todos.filter((t) => matchesTodoFilter(t, filter)).length,
    findById: async (id) => {
      const found = todos.find((t) => t._id.toString() === String(id));
      return attachTodoMethods(found);
    },
    create: async (data) => {
      const now = new Date();
      const record = {
        _id: new mongoose.Types.ObjectId(),
        title: data.title,
        description: data.description || '',
        status: data.status || 'Todo',
        priority: data.priority || 'Medium',
        dueDate: data.dueDate || null,
        user: data.user,
        createdAt: now,
        updatedAt: now,
      };
      todos.push(record);
      return attachTodoMethods(record);
    },
  };

  const reset = () => {
    users.length = 0;
    todos.length = 0;
  };

  return { UserModel, TodoModel, reset };
}

module.exports = { createMockDb };
