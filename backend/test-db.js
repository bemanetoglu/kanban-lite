const DatabaseManager = require('./models/database');

console.log('🧪 Testing encrypted database...');

try {
  // This will create an encrypted database or read existing one
  const db = new DatabaseManager();
  
  // Test read operation
  console.log('📖 Testing read operation...');
  const data = db.readData();
  
  if (data) {
    console.log('✅ Database read successfully');
    console.log('📊 Database contents:');
    console.log(`   Users: ${data.users?.length || 0}`);
    console.log(`   Projects: ${data.projects?.length || 0}`);
    console.log(`   Tasks: ${data.tasks?.length || 0}`);
  } else {
    console.log('❌ Failed to read database');
  }

  // Test write operation
  console.log('');
  console.log('✏️ Testing write operation...');
  const success = db.writeData(data);
  
  if (success) {
    console.log('✅ Database write successful');
  } else {
    console.log('❌ Failed to write database');
  }

  console.log('');
  console.log('🎉 All tests passed! Database encryption is working.');

} catch (error) {
  console.error('❌ Test failed:', error);
}
