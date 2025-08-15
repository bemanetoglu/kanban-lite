import React, { useState, useEffect } from 'react';
import api from '../services/api';

const FiltersPanel = ({ projectId, onFiltersChange, isOpen, onToggle }) => {
  const [filters, setFilters] = useState({
    assignedTo: '',
    status: '',
    priority: ''
  });
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (projectId && isOpen) {
      fetchMembers();
    }
  }, [projectId, isOpen]);

  const fetchMembers = async () => {
    try {
      const response = await api.get(`/projects/${projectId}/members`);
      setMembers(response.data.members);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      assignedTo: '',
      status: '',
      priority: ''
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  if (!isOpen) {
    return (
      <div className="filters-toggle">
        <button onClick={onToggle} className="filters-toggle-btn">
          🔽 Filters
        </button>
      </div>
    );
  }

  return (
    <div className="filters-panel">
      <div className="filters-header">
        <h3>Filters</h3>
        <button onClick={onToggle} className="filters-close-btn">×</button>
      </div>
      
      <div className="filter-group">
        <label>Assigned To:</label>
        <select 
          value={filters.assignedTo} 
          onChange={(e) => handleFilterChange('assignedTo', e.target.value)}
        >
          <option value="">All Members</option>
          {members.map(member => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Status:</label>
        <select 
          value={filters.status} 
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Priority:</label>
        <select 
          value={filters.priority} 
          onChange={(e) => handleFilterChange('priority', e.target.value)}
        >
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <button onClick={clearFilters} className="clear-filters-btn">
        Clear All Filters
      </button>
    </div>
  );
};

export default FiltersPanel;
