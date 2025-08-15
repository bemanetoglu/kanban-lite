import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import Column from './Column';
import FiltersPanel from './FiltersPanel';
import ProjectStatusManager from './ProjectStatusManager';
import TaskAssignmentModal from './TaskAssignmentModal';
import { projectsApi, tasksApi } from '../services/api';

const KanbanBoard = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({});

  const columns = [
    { title: 'Yapılacaklar', status: 'todo' },
    { title: 'Devam Ediyor', status: 'progress' },
    { title: 'Tamamlandı', status: 'done' }
  ];

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [projectId]);

  // Effect to re-fetch tasks when filters change
  useEffect(() => {
    if (projectId && Object.keys(filters).length > 0) {
      fetchTasks();
    }
  }, [filters]);

  const fetchProject = async () => {
    try {
      const response = await projectsApi.getById(projectId);
      setProject(response.data.project);
    } catch (error) {
      if (error.response?.status === 404) {
        navigate('/projects');
      } else {
        setError('Proje yüklenirken hata oluştu');
      }
    }
  };

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.assignedTo) params.append('assignedTo', filters.assignedTo);
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);

      const response = await tasksApi.getByProject(projectId, params.toString());
      setTasks(response.data.tasks);
      setFilteredTasks(response.data.tasks);
    } catch (error) {
      setError('Görevler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    // Update task status in backend
    try {
      await tasksApi.update(taskId, { status: newStatus });
      
      // Update local state
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === taskId ? { ...task, status: newStatus } : task
        )
      );
    } catch (error) {
      console.error('Error updating task status:', error);
      // Optionally refresh tasks from server on error
      fetchTasks();
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;

    try {
      await projectsApi.addMember(projectId, { userName: newMemberName });
      setNewMemberName('');
      setShowAddMember(false);
      fetchProject();
    } catch (error) {
      setError(error.response?.data?.error || 'Üye eklenirken hata oluştu');
    }
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleProjectStatusUpdate = (projectId, newStatus) => {
    setProject(prev => ({ ...prev, status: newStatus }));
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleTaskUpdate = () => {
    fetchTasks();
    setShowTaskModal(false);
    setEditingTask(null);
  };

  if (loading) {
    return <div className="loading">Kanban board yükleniyor...</div>;
  }

  if (!project) {
    return <div className="loading">Proje bulunamadı</div>;
  }

  return (
    <div className="kanban-container">
      <div className="kanban-header">
        <div>
          <h2>{project.name}</h2>
          <div style={{ color: '#7f8c8d', marginTop: '0.5rem' }}>
            Sahibi: {project.ownerName} | 
            Üyeler: {project.members?.map(m => m.name).join(', ')}
          </div>
          <ProjectStatusManager 
            project={project} 
            onStatusUpdate={handleProjectStatusUpdate} 
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <button 
            className="btn btn-success"
            onClick={handleCreateTask}
          >
            + Yeni Görev
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddMember(true)}
          >
            Üye Ekle
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/projects')}
          >
            Geri Dön
          </button>
        </div>
      </div>

      {error && <div className="error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="board-container">
        <FiltersPanel 
          projectId={projectId}
          isOpen={showFilters}
          onToggle={() => setShowFilters(!showFilters)}
          onFiltersChange={handleFiltersChange}
        />
        
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="kanban-board">
            {columns.map((column) => (
              <Column
                key={column.status}
                title={column.title}
                status={column.status}
                tasks={filteredTasks}
                projectId={projectId}
                onTasksUpdate={fetchTasks}
                onTaskEdit={handleEditTask}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      {showAddMember && (
        <div className="modal-overlay" onClick={() => setShowAddMember(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Üye Ekle</h3>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label htmlFor="memberName">Kullanıcı Adı</label>
                <input
                  type="text"
                  id="memberName"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAddMember(false)}
                >
                  İptal
                </button>
                <button type="submit" className="btn btn-primary">
                  Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskModal && (
        <TaskAssignmentModal
          task={editingTask}
          projectId={projectId}
          isOpen={showTaskModal}
          onClose={() => setShowTaskModal(false)}
          onTaskUpdate={handleTaskUpdate}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
