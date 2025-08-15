require('dotenv').config();
const express = require('express');
const cors = require('cors');
const database = require('./models/database');
const SecurityUtils = require('./utils/security');

const app = express();
const PORT = process.env.PORT || 5000;

// Security validation on startup
console.log('🔐 Validating security configuration...');
if (!SecurityUtils.validateEnvironment()) {
  process.exit(1);
}

// Set secure file permissions for database
const path = require('path');
const dbPath = path.join(__dirname, 'db/database.json.enc');
if (require('fs').existsSync(dbPath)) {
  SecurityUtils.setFilePermissions(dbPath);
}

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Kanban Lite Backend is running',
    timestamp: new Date().toISOString(),
    security: {
      database: 'Encrypted',
      authentication: 'JWT'
    }
  });
});

// Security report endpoint (development only)
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/security-report', (req, res) => {
    res.json(SecurityUtils.createSecurityReport());
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT. Graceful shutdown...');
  database.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM. Graceful shutdown...');
  database.close();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
});
