const database = require('../models/database');

const createProject = (req, res) => {
  const { name } = req.body;
  const ownerId = req.user.userId;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  try {
    const project = database.createProject(name, ownerId);

    res.status(201).json({
      message: 'Project created successfully',
      project: { id: project.id, name, ownerId }
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
};

const getUserProjects = (req, res) => {
  const userId = req.user.userId;
  const { status } = req.query; // filter: active, closed, archived
  
  try {
    const projects = database.getUserProjects(userId, status);
    res.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

const getProject = (req, res) => {
  const { id } = req.params;
  const userId = req.user.userId;
  
  try {
    const project = database.getProjectById(id, userId);

    if (!project) {
      return res.status(404).json({ error: 'Project not found or access denied' });
    }

    res.json({ project });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
};

const addMember = (req, res) => {
  const { id } = req.params;
  const { userName } = req.body;
  const userId = req.user.userId;

  if (!userName) {
    return res.status(400).json({ error: 'User name is required' });
  }

  try {
    const member = database.addProjectMember(id, userName, userId);

    res.json({ 
      message: 'Member added successfully',
      member
    });
  } catch (error) {
    console.error('Add member error:', error);
    if (error.message === 'Project not found or access denied') {
      return res.status(403).json({ error: error.message });
    }
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'User is already a member') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to add member' });
  }
};

const updateProjectStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // active, closed, archived
  const userId = req.user.userId;

  if (!status || !['active', 'closed', 'archived'].includes(status)) {
    return res.status(400).json({ error: 'Valid status is required (active, closed, archived)' });
  }

  try {
    const project = database.updateProjectStatus(id, status, userId);
    res.json({ 
      message: 'Project status updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project status error:', error);
    if (error.message === 'Project not found or access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update project status' });
  }
};

const getProjectMembers = (req, res) => {
  const { id } = req.params;
  const userId = req.user.userId;

  try {
    const members = database.getProjectMembers(id, userId);
    res.json({ members });
  } catch (error) {
    console.error('Get project members error:', error);
    if (error.message === 'Project not found or access denied') {
      return res.status(403).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to fetch project members' });
  }
};

module.exports = {
  createProject,
  getUserProjects,
  getProject,
  addMember,
  updateProjectStatus,
  getProjectMembers
};
