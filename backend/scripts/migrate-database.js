const fs = require('fs');
const path = require('path');
const CryptoJS = require('crypto-js');
require('dotenv').config();

const oldDbPath = path.join(__dirname, '../db/database.json');
const newDbPath = path.join(__dirname, '../db/database.json.enc');
const ENCRYPTION_KEY = process.env.DB_ENCRYPTION_KEY || 'kanban-lite-default-key-2025';

console.log('🔐 Database Migration: Converting plain JSON to encrypted format...');

try {
  // Check if old database exists
  if (!fs.existsSync(oldDbPath)) {
    console.log('❌ No plain database file found at:', oldDbPath);
    process.exit(1);
  }

  // Read plain JSON data
  const plainData = fs.readFileSync(oldDbPath, 'utf8');
  console.log('✅ Plain database read successfully');

  // Validate JSON
  const data = JSON.parse(plainData);
  console.log('✅ JSON validation passed');

  // Migrate data structure if needed
  let needsUpdate = false;
  
  // Add new fields to projects if they don't exist
  if (data.projects) {
    data.projects.forEach(project => {
      if (!project.hasOwnProperty('status')) {
        project.status = 'active';
        needsUpdate = true;
      }
      if (!project.hasOwnProperty('archivedAt')) {
        project.archivedAt = null;
        needsUpdate = true;
      }
    });
  }
  
  // Add new fields to tasks if they don't exist
  if (data.tasks) {
    data.tasks.forEach(task => {
      if (!task.hasOwnProperty('assignedTo')) {
        task.assignedTo = null;
        needsUpdate = true;
      }
      if (!task.hasOwnProperty('priority')) {
        task.priority = 'medium';
        needsUpdate = true;
      }
      if (!task.hasOwnProperty('dueDate')) {
        task.dueDate = null;
        needsUpdate = true;
      }
    });
  }

  if (needsUpdate) {
    console.log('✅ Data structure updated with new fields');
  }

  // Encrypt the data
  const jsonString = JSON.stringify(data, null, 2);
  const encryptedData = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
  console.log('✅ Database encrypted successfully');

  // Write encrypted data
  fs.writeFileSync(newDbPath, encryptedData);
  console.log('✅ Encrypted database saved to:', newDbPath);

  // Create backup of original file
  const backupPath = oldDbPath + '.backup';
  fs.copyFileSync(oldDbPath, backupPath);
  console.log('✅ Backup created at:', backupPath);

  // Remove original plain file
  fs.unlinkSync(oldDbPath);
  console.log('✅ Original plain file removed');

  console.log('');
  console.log('🎉 Migration completed successfully!');
  console.log('📊 Database stats:');
  console.log(`   Users: ${data.users?.length || 0}`);
  console.log(`   Projects: ${data.projects?.length || 0}`);
  console.log(`   Tasks: ${data.tasks?.length || 0}`);
  console.log('');
  console.log('🔒 Your database is now encrypted and secure!');

} catch (error) {
  console.error('❌ Migration failed:', error);
  process.exit(1);
}
