const database = require('../models/database');

const getProjectTasks = (req, res) => {
  const { projectId } = req.params;
  const userId = req.user.userId;
  const { assignedTo, status, priority } = req.query; // filters
  
  try {
    const tasks = database.getProjectTasks(projectId, userId, {
      assignedTo,
      status,
      priority
    });
    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

const createTask = (req, res) => {
  const { projectId } = req.params;
  const { title, description, assignedTo, priority, dueDate } = req.body;
  const userId = req.user.userId;

  if (!title) {
    return res.status(400).json({ error: 'Task title is required' });
  }

  try {
    const task = database.createTask(projectId, {
      title,
      description,
      assignedTo,
      priority: priority || 'medium',
      dueDate
    }, userId);

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create task' });
  }
};

const updateTask = (req, res) => {
  const { taskId } = req.params;
  const { title, description, status, assignedTo, priority, dueDate } = req.body;
  const userId = req.user.userId;
  
  try {
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    database.updateTask(taskId, updates, userId);
    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    console.error('Update task error:', error);
    if (error.message === 'Task not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update task' });
  }
};

const deleteTask = (req, res) => {
  const { taskId } = req.params;
  const userId = req.user.userId;
  
  try {
    database.deleteTask(taskId, userId);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    if (error.message === 'Task not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

const getTaskTodos = (req, res) => {
  const { taskId } = req.params;
  const userId = req.user.userId;
  
  try {
    const todos = database.getTaskTodos(taskId, userId);
    res.json({ todos });
  } catch (error) {
    console.error('Get todos error:', error);
    if (error.message === 'Task not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
};

const addTodo = (req, res) => {
  const { taskId } = req.params;
  const { text } = req.body;
  const userId = req.user.userId;

  if (!text) {
    return res.status(400).json({ error: 'Todo text is required' });
  }

  try {
    const todo = database.createTodo(taskId, text, userId);

    res.status(201).json({
      message: 'Todo added successfully',
      todo
    });
  } catch (error) {
    console.error('Add todo error:', error);
    if (error.message === 'Task not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to add todo' });
  }
};

const updateTodo = (req, res) => {
  const { todoId } = req.params;
  const { text, isCompleted } = req.body;
  const userId = req.user.userId;
  
  try {
    const updates = {};
    if (text !== undefined) updates.text = text;
    if (isCompleted !== undefined) updates.isCompleted = isCompleted;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    database.updateTodo(todoId, updates, userId);
    res.json({ message: 'Todo updated successfully' });
  } catch (error) {
    console.error('Update todo error:', error);
    if (error.message === 'Todo not found' || error.message === 'Task not found') {
      return res.status(404).json({ error: 'Todo not found or access denied' });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update todo' });
  }
};

const deleteTodo = (req, res) => {
  const { todoId } = req.params;
  const userId = req.user.userId;
  
  try {
    database.deleteTodo(todoId, userId);
    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Delete todo error:', error);
    if (error.message === 'Todo not found' || error.message === 'Task not found') {
      return res.status(404).json({ error: 'Todo not found or access denied' });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to delete todo' });
  }
};

module.exports = {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskTodos,
  addTodo,
  updateTodo,
  deleteTodo
};
