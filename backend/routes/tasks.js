const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskTodos,
  addTodo,
  updateTodo,
  deleteTodo
} = require('../controllers/taskController');

// All task routes require authentication
router.use(authenticateToken);

// Task routes
router.get('/project/:projectId', getProjectTasks);
router.post('/project/:projectId', createTask);
router.put('/:taskId', updateTask);
router.delete('/:taskId', deleteTask);

// Todo routes
router.get('/:taskId/todos', getTaskTodos);
router.post('/:taskId/todos', addTodo);
router.put('/todos/:todoId', updateTodo);
router.delete('/todos/:todoId', deleteTodo);

module.exports = router;
