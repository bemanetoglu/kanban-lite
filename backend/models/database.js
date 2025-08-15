const fs = require('fs');
const path = require('path');
const CryptoJS = require('crypto-js');

const dbPath = path.join(__dirname, '../db/database.json.enc');
const ENCRYPTION_KEY = process.env.DB_ENCRYPTION_KEY || 'kanban-lite-default-key-2025';

class DatabaseManager {
  constructor() {
    this.initializeDatabase();
    console.log('Encrypted JSON Database initialized');
  }

  initializeDatabase() {
    const dbDir = path.dirname(dbPath);
    
    // Create db directory if it doesn't exist
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Initialize database file if it doesn't exist
    if (!fs.existsSync(dbPath)) {
      const initialData = {
        users: [],
        projects: [],
        project_members: [],
        tasks: [],
        task_todos: [],
        counters: {
          users: 1,
          projects: 1,
          project_members: 1,
          tasks: 1,
          task_todos: 1
        }
      };
      this.writeData(initialData);
    }
    
    // Migrate existing database if needed
    this.migrateDatabase();
  }

  readData() {
    try {
      if (!fs.existsSync(dbPath)) {
        return null;
      }
      
      const encryptedData = fs.readFileSync(dbPath, 'utf8');
      const decryptedBytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
      const decryptedData = decryptedBytes.toString(CryptoJS.enc.Utf8);
      
      if (!decryptedData) {
        console.error('Failed to decrypt database');
        return null;
      }
      
      return JSON.parse(decryptedData);
    } catch (error) {
      console.error('Error reading encrypted database:', error);
      return null;
    }
  }

  writeData(data) {
    try {
      const jsonString = JSON.stringify(data, null, 2);
      const encryptedData = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
      fs.writeFileSync(dbPath, encryptedData);
      return true;
    } catch (error) {
      console.error('Error writing encrypted database:', error);
      return false;
    }
  }

  // User operations
  createUser(name, passwordHash) {
    const data = this.readData();
    if (!data) return null;

    // Check if user exists
    const existingUser = data.users.find(user => user.name === name);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const newUser = {
      id: data.counters.users++,
      name,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    this.writeData(data);

    return newUser;
  }

  findUserByName(name) {
    const data = this.readData();
    if (!data) return null;

    return data.users.find(user => user.name === name);
  }

  // Project operations
  createProject(name, ownerId) {
    const data = this.readData();
    if (!data) return null;

    const newProject = {
      id: data.counters.projects++,
      name,
      ownerId,
      createdAt: new Date().toISOString()
    };

    data.projects.push(newProject);

    // Add owner as member
    const newMember = {
      id: data.counters.project_members++,
      projectId: newProject.id,
      userId: ownerId,
      addedAt: new Date().toISOString()
    };

    data.project_members.push(newMember);
    this.writeData(data);

    return newProject;
  }

  getUserProjects(userId, statusFilter = null) {
    const data = this.readData();
    if (!data) return [];

    const userProjectIds = data.project_members
      .filter(member => member.userId === userId)
      .map(member => member.projectId);

    const projects = data.projects
      .filter(project => {
        if (!userProjectIds.includes(project.id)) return false;
        if (statusFilter && project.status !== statusFilter) return false;
        return true;
      })
      .map(project => {
        const owner = data.users.find(user => user.id === project.ownerId);
        return {
          ...project,
          ownerName: owner ? owner.name : 'Unknown'
        };
      });

    return projects;
  }

  getProjectById(projectId, userId) {
    const data = this.readData();
    if (!data) return null;

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === parseInt(projectId) && member.userId === userId
    );

    if (!isMember) return null;

    const project = data.projects.find(p => p.id === parseInt(projectId));
    if (!project) return null;

    const owner = data.users.find(user => user.id === project.ownerId);
    const members = data.project_members
      .filter(member => member.projectId === project.id)
      .map(member => {
        const user = data.users.find(u => u.id === member.userId);
        return user ? { id: user.id, name: user.name } : null;
      })
      .filter(Boolean);

    return {
      ...project,
      ownerName: owner ? owner.name : 'Unknown',
      members
    };
  }

  addProjectMember(projectId, userName, ownerId) {
    const data = this.readData();
    if (!data) return null;

    const project = data.projects.find(p => p.id === parseInt(projectId));
    if (!project || project.ownerId !== ownerId) {
      throw new Error('Project not found or access denied');
    }

    const user = data.users.find(u => u.name === userName);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if already member
    const existingMember = data.project_members.find(
      member => member.projectId === parseInt(projectId) && member.userId === user.id
    );

    if (existingMember) {
      throw new Error('User is already a member');
    }

    const newMember = {
      id: data.counters.project_members++,
      projectId: parseInt(projectId),
      userId: user.id,
      addedAt: new Date().toISOString()
    };

    data.project_members.push(newMember);
    this.writeData(data);

    return { id: user.id, name: user.name };
  }

  // Task operations
  getProjectTasks(projectId, userId, filters = {}) {
    const data = this.readData();
    if (!data) return [];

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === parseInt(projectId) && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    let tasks = data.tasks.filter(task => task.projectId === parseInt(projectId));

    // Apply filters
    if (filters.assignedTo) {
      tasks = tasks.filter(task => task.assignedTo === parseInt(filters.assignedTo));
    }
    if (filters.status) {
      tasks = tasks.filter(task => task.status === filters.status);
    }
    if (filters.priority) {
      tasks = tasks.filter(task => task.priority === filters.priority);
    }

    // Add assignee name to tasks
    tasks = tasks.map(task => {
      if (task.assignedTo) {
        const assignee = data.users.find(user => user.id === task.assignedTo);
        task.assigneeName = assignee ? assignee.name : 'Unknown User';
      }
      return task;
    });

    return tasks;
  }

  createTask(projectId, taskData, userId) {
    const data = this.readData();
    if (!data) return null;

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === parseInt(projectId) && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    const newTask = {
      id: data.counters.tasks++,
      projectId: parseInt(projectId),
      title: taskData.title,
      description: taskData.description || '',
      status: 'todo',
      assignedTo: taskData.assignedTo ? parseInt(taskData.assignedTo) : null,
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.tasks.push(newTask);
    this.writeData(data);

    return newTask;
  }

  updateTask(taskId, updates, userId) {
    const data = this.readData();
    if (!data) return false;

    const task = data.tasks.find(t => t.id === parseInt(taskId));
    if (!task) throw new Error('Task not found');

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    // Update task
    Object.assign(task, updates, { updatedAt: new Date().toISOString() });
    this.writeData(data);

    return true;
  }

  deleteTask(taskId, userId) {
    const data = this.readData();
    if (!data) return false;

    const taskIndex = data.tasks.findIndex(t => t.id === parseInt(taskId));
    if (taskIndex === -1) throw new Error('Task not found');

    const task = data.tasks[taskIndex];

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    // Delete task and its todos
    data.tasks.splice(taskIndex, 1);
    data.task_todos = data.task_todos.filter(todo => todo.taskId !== parseInt(taskId));
    this.writeData(data);

    return true;
  }

  // Todo operations
  getTaskTodos(taskId, userId) {
    const data = this.readData();
    if (!data) return [];

    const task = data.tasks.find(t => t.id === parseInt(taskId));
    if (!task) throw new Error('Task not found');

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    return data.task_todos.filter(todo => todo.taskId === parseInt(taskId));
  }

  createTodo(taskId, text, userId) {
    const data = this.readData();
    if (!data) return null;

    const task = data.tasks.find(t => t.id === parseInt(taskId));
    if (!task) throw new Error('Task not found');

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    const newTodo = {
      id: data.counters.task_todos++,
      taskId: parseInt(taskId),
      text,
      isCompleted: false,
      createdAt: new Date().toISOString()
    };

    data.task_todos.push(newTodo);
    this.writeData(data);

    return newTodo;
  }

  updateTodo(todoId, updates, userId) {
    const data = this.readData();
    if (!data) return false;

    const todo = data.task_todos.find(t => t.id === parseInt(todoId));
    if (!todo) throw new Error('Todo not found');

    const task = data.tasks.find(t => t.id === todo.taskId);
    if (!task) throw new Error('Task not found');

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    Object.assign(todo, updates);
    this.writeData(data);

    return true;
  }

  deleteTodo(todoId, userId) {
    const data = this.readData();
    if (!data) return false;

    const todoIndex = data.task_todos.findIndex(t => t.id === parseInt(todoId));
    if (todoIndex === -1) throw new Error('Todo not found');

    const todo = data.task_todos[todoIndex];
    const task = data.tasks.find(t => t.id === todo.taskId);
    if (!task) throw new Error('Task not found');

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === task.projectId && member.userId === userId
    );

    if (!isMember) throw new Error('Access denied');

    data.task_todos.splice(todoIndex, 1);
    this.writeData(data);

    return true;
  }

  updateProjectStatus(projectId, status, userId) {
    const data = this.readData();
    if (!data) return null;

    const project = data.projects.find(p => p.id === parseInt(projectId));
    if (!project) throw new Error('Project not found or access denied');

    // Check if user is project owner
    if (project.ownerId !== userId) throw new Error('Project not found or access denied');

    project.status = status;
    if (status === 'archived') {
      project.archivedAt = new Date().toISOString();
    } else if (project.archivedAt && status === 'active') {
      project.archivedAt = null;
    }

    this.writeData(data);
    return project;
  }

  getProjectMembers(projectId, userId) {
    const data = this.readData();
    if (!data) return [];

    // Check if user is member
    const isMember = data.project_members.some(
      member => member.projectId === parseInt(projectId) && member.userId === userId
    );

    if (!isMember) throw new Error('Project not found or access denied');

    const memberIds = data.project_members
      .filter(member => member.projectId === parseInt(projectId))
      .map(member => member.userId);

    const members = data.users
      .filter(user => memberIds.includes(user.id))
      .map(user => ({
        id: user.id,
        name: user.name,
        joinedAt: data.project_members.find(m => m.projectId === parseInt(projectId) && m.userId === user.id)?.addedAt
      }));

    return members;
  }

  migrateDatabase() {
    const data = this.readData();
    if (!data) return;
    
    let needsUpdate = false;
    
    // Add new fields to projects if they don't exist
    data.projects.forEach(project => {
      if (!project.hasOwnProperty('status')) {
        project.status = 'active'; // active, closed, archived
        needsUpdate = true;
      }
      if (!project.hasOwnProperty('archivedAt')) {
        project.archivedAt = null;
        needsUpdate = true;
      }
    });
    
    // Add new fields to tasks if they don't exist
    data.tasks.forEach(task => {
      if (!task.hasOwnProperty('assignedTo')) {
        task.assignedTo = null;
        needsUpdate = true;
      }
      if (!task.hasOwnProperty('priority')) {
        task.priority = 'medium'; // low, medium, high
        needsUpdate = true;
      }
      if (!task.hasOwnProperty('dueDate')) {
        task.dueDate = null;
        needsUpdate = true;
      }
    });
    
    if (needsUpdate) {
      this.writeData(data);
      console.log('Database migrated with new fields');
    }
  }

  close() {
    console.log('JSON Database connection closed');
  }
}

module.exports = new DatabaseManager();
