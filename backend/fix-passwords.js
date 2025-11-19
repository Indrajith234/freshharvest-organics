const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function fixPasswords() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Fixing passwords...');
    
    // Create correct password hashes
    const adminPassword = await bcrypt.hash('admin123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);
    
    console.log('🔑 New admin hash:', adminPassword);
    console.log('🔑 New customer hash:', customerPassword);
    
    // Update admin password
    await client.query(
      'UPDATE users SET password = $1 WHERE email = $2',
      [adminPassword, 'admin@freshharvest.com']
    );
    console.log('✅ Updated admin password');
    
    // Update customer password  
    await client.query(
      'UPDATE users SET password = $1 WHERE email = $2',
      [customerPassword, 'customer@test.com']
    );
    console.log('✅ Updated customer password');
    
    // Verify
    const users = await client.query('SELECT email, password FROM users');
    console.log('\n📋 Updated passwords:');
    users.rows.forEach(user => {
      console.log(`   ${user.email}: ${user.password.substring(0, 30)}...`);
    });
    
    // Test the passwords
    console.log('\n🧪 Testing passwords:');
    for (let user of users.rows) {
      const testPassword = user.email === 'admin@freshharvest.com' ? 'admin123' : 'customer123';
      const isValid = await bcrypt.compare(testPassword, user.password);
      console.log(`   ${user.email}: ${isValid ? '✅ Valid' : '❌ Invalid'}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    client.release();
    process.exit();
  }
}

fixPasswords();
