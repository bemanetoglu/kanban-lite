import React, { useState } from 'react';
import api from '../services/api';

const ProjectStatusManager = ({ project, onStatusUpdate }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus) => {
    if (window.confirm(`Are you sure you want to ${newStatus} this project?`)) {
      setIsUpdating(true);
      try {
        await api.patch(`/projects/${project.id}/status`, { status: newStatus });
        onStatusUpdate(project.id, newStatus);
      } catch (error) {
        console.error('Error updating project status:', error);
        alert('Failed to update project status');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'green', label: 'Active' },
      closed: { color: 'orange', label: 'Closed' },
      archived: { color: 'gray', label: 'Archived' }
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span className={`status-badge status-${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="project-status-manager">
      <div className="current-status">
        Current Status: {getStatusBadge(project.status)}
      </div>
      
      {project.status === 'active' && (
        <div className="status-actions">
          <button 
            onClick={() => handleStatusChange('closed')}
            disabled={isUpdating}
            className="btn btn-warning"
          >
            {isUpdating ? 'Updating...' : 'Close Project'}
          </button>
          <button 
            onClick={() => handleStatusChange('archived')}
            disabled={isUpdating}
            className="btn btn-secondary"
          >
            {isUpdating ? 'Updating...' : 'Archive Project'}
          </button>
        </div>
      )}
      
      {project.status === 'closed' && (
        <div className="status-actions">
          <button 
            onClick={() => handleStatusChange('active')}
            disabled={isUpdating}
            className="btn btn-success"
          >
            {isUpdating ? 'Updating...' : 'Reopen Project'}
          </button>
          <button 
            onClick={() => handleStatusChange('archived')}
            disabled={isUpdating}
            className="btn btn-secondary"
          >
            {isUpdating ? 'Updating...' : 'Archive Project'}
          </button>
        </div>
      )}
      
      {project.status === 'archived' && (
        <div className="status-actions">
          <button 
            onClick={() => handleStatusChange('active')}
            disabled={isUpdating}
            className="btn btn-success"
          >
            {isUpdating ? 'Updating...' : 'Restore Project'}
          </button>
        </div>
      )}
      
      {project.archivedAt && (
        <div className="archived-info">
          Archived on: {new Date(project.archivedAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default ProjectStatusManager;
