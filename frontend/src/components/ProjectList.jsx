import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectsApi } from '../services/api';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, [statusFilter]);

  useEffect(() => {
    setFilteredProjects(projects);
  }, [projects]);

  const fetchProjects = async () => {
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const response = await projectsApi.getAll(params);
      setProjects(response.data.projects);
    } catch (error) {
      setError('Projeler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      await projectsApi.create({ name: newProjectName });
      setNewProjectName('');
      setShowCreateForm(false);
      fetchProjects();
    } catch (error) {
      setError('Proje oluşturulurken hata oluştu');
    }
  };

  const handleProjectClick = (projectId) => {
    navigate(`/projects/${projectId}`);
  };

  if (loading) {
    return <div className="loading">Projeler yükleniyor...</div>;
  }

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h2>Projelerim</h2>
        <div className="projects-filters">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="status-filter"
          >
            <option value="">Tüm Projeler</option>
            <option value="active">Aktif Projeler</option>
            <option value="closed">Kapalı Projeler</option>
            <option value="archived">Arşivlenmiş Projeler</option>
          </select>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateForm(true)}
        >
          Yeni Proje
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {filteredProjects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
          {statusFilter ? `${statusFilter} durumunda proje bulunamadı.` : 'Henüz hiç projeniz yok. Yeni bir proje oluşturun!'}
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <div 
              key={project.id} 
              className="project-card"
              onClick={() => handleProjectClick(project.id)}
            >
              <h3>{project.name}</h3>
              <div className="owner">Sahibi: {project.ownerName}</div>
              {project.members && (
                <div className="members">
                  {project.members.map((member) => (
                    <span key={member.id} className="member-tag">
                      {member.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreateForm && (
        <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Yeni Proje Oluştur</h3>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label htmlFor="projectName">Proje Adı</label>
                <input
                  type="text"
                  id="projectName"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  İptal
                </button>
                <button type="submit" className="btn btn-primary">
                  Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectList;
