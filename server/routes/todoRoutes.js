const express = require('express');
const {
  getTodos,
  getTodoStats,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
} = require('../controllers/todoController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// Define /stats before /:id so "stats" is not treated as an ID parameter
router.get('/stats', getTodoStats);
router.route('/').get(getTodos).post(createTodo);
router.route('/:id').get(getTodoById).put(updateTodo).delete(deleteTodo);

module.exports = router;
