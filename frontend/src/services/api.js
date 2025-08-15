import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

// Projects API
export const projectsApi = {
  getAll: (params = '') => api.get(`/projects${params}`),
  getById: (id) => api.get(`/projects/${id}`),
  create: (projectData) => api.post('/projects', projectData),
  addMember: (projectId, userData) => api.post(`/projects/${projectId}/members`, userData),
  getMembers: (projectId) => api.get(`/projects/${projectId}/members`),
  updateStatus: (projectId, statusData) => api.patch(`/projects/${projectId}/status`, statusData),
};

// Tasks API
export const tasksApi = {
  getByProject: (projectId, params = '') => api.get(`/tasks/project/${projectId}${params ? '?' + params : ''}`),
  create: (projectId, taskData) => api.post(`/tasks/project/${projectId}`, taskData),
  update: (taskId, taskData) => api.put(`/tasks/${taskId}`, taskData),
  delete: (taskId) => api.delete(`/tasks/${taskId}`),
  
  // Todos
  getTodos: (taskId) => api.get(`/tasks/${taskId}/todos`),
  addTodo: (taskId, todoData) => api.post(`/tasks/${taskId}/todos`, todoData),
  updateTodo: (todoId, todoData) => api.put(`/tasks/todos/${todoId}`, todoData),
  deleteTodo: (todoId) => api.delete(`/tasks/todos/${todoId}`),
};

export default api;
