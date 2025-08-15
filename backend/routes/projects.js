const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  createProject,
  getUserProjects,
  getProject,
  addMember,
  updateProjectStatus,
  getProjectMembers
} = require('../controllers/projectController');

// All project routes require authentication
router.use(authenticateToken);

router.post('/', createProject);
router.get('/', getUserProjects);
router.get('/:id', getProject);
router.post('/:id/members', addMember);
router.get('/:id/members', getProjectMembers);
router.patch('/:id/status', updateProjectStatus);

module.exports = router;
