const bcrypt = require('bcryptjs');
const pool = require('./config/database');

async function createUsers() {
  const client = await pool.connect();
  let exitCode = 0;

  try {
    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);
    
    // Insert admin user
    await client.query(
      `INSERT INTO users (name, email, password, user_type) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO NOTHING`,
      ['Admin User', 'admin@freshharvest.com', adminPassword, 'admin']
    );
    
    // Insert customer user
    await client.query(
      `INSERT INTO users (name, email, password, user_type) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO NOTHING`,
      ['John Customer', 'customer@test.com', customerPassword, 'customer']
    );
    
    console.log('✅ Users created successfully!');
    console.log('👑 Admin: admin@freshharvest.com / admin123');
    console.log('👤 Customer: customer@test.com / customer123');
  } catch (error) {
    console.error('❌ Error creating users:', error);
    exitCode = 1;
  } finally {
    client.release();
    process.exit(exitCode);
  }
}

createUsers();