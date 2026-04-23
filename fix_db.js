const { Client } = require('pg');
require('dotenv').config();

const dbClient = new Client({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  password: process.env.DB_PASS || 'Nunnumon',
  port: 5432,
  database: process.env.DB_NAME || 'AgriAssist',
});

async function run() {
  try {
    await dbClient.connect();
    console.log('Connected to AgriAssist DB. Adding missing columns...');
    
    await dbClient.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS phone VARCHAR(255),
      ADD COLUMN IF NOT EXISTS address TEXT,
      ADD COLUMN IF NOT EXISTS pincode VARCHAR(50),
      ADD COLUMN IF NOT EXISTS profile_image TEXT,
      ADD COLUMN IF NOT EXISTS about TEXT;
    `);

    console.log('Successfully added missing columns to users table!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await dbClient.end();
  }
}

run();
