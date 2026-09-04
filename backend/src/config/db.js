const { Pool } = require('pg');
require('dotenv').config();

const connStr = process.env.DATABASE_URL || '';
const isCloudOrProd =
  process.env.NODE_ENV === 'production' ||
  connStr.includes('supabase') ||
  connStr.includes('neon.tech') ||
  connStr.includes('sslmode=require');

const pool = new Pool({
  connectionString: connStr,
  ssl: isCloudOrProd ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
