// backend/config/database.js
const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || (
  process.env.DB_HOST
    ? `postgresql://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || ''}@${process.env.DB_HOST}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'freshharvest'}`
    : null
);

// Pool config: prefer connectionString, enable SSL in production
const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
  // optional timeouts you can tweak:
  // connectionTimeoutMillis: 5000,
  // idleTimeoutMillis: 10000,
});

// Safe debug: print a short redacted snippet (do NOT log full credentials)
if (connectionString) {
  try {
    const redacted = connectionString.replace(/\/\/(.*?):(.*?)@/, '//REDACTED:REDACTED@');
    console.log('🔌 Database pool created — connectionString preview:', redacted.slice(0, 80));
  } catch (e) {
    console.log('🔌 Database pool created (connection string set)');
  }
} else {
  console.warn('⚠️ No DATABASE_URL or DB_* env vars found. Pool created without connection string.');
}

// Connection listeners
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});

// Graceful shutdown
const shutdown = async () => {
  try {
    console.log('🛑 Closing database connection...');
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error during DB shutdown:', err);
    process.exit(1);
  }
};
// process
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = pool;
