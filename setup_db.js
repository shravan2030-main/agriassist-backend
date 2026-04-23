const { Client } = require('pg');
require('dotenv').config();

async function setup() {
  const dbUser = process.env.DB_USER || 'postgres';
  const dbHost = process.env.DB_HOST || 'localhost';
  const dbPass = process.env.DB_PASS || 'Nunnumon';
  const dbName = process.env.DB_NAME || 'AgriAssist';

  // 1. Connect to default postgres DB to create the new database
  const client = new Client({
    user: dbUser,
    host: dbHost,
    password: dbPass,
    port: 5432,
    database: 'postgres', // default db
  });

  try {
    await client.connect();
    console.log('Connected to default PostgreSQL database.');
    
    // Check if db exists
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname='${dbName.toLowerCase()}'`);
    if (res.rowCount === 0) {
      console.log(`Creating database ${dbName}...`);
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log('Database created.');
    } else {
      console.log(`Database ${dbName} already exists.`);
    }
  } catch (err) {
    console.error('Error connecting to postgres default DB. Make sure PostgreSQL is running and credentials are correct in .env:', err);
    process.exit(1);
  } finally {
    await client.end();
  }

  // 2. Connect to the new database to create tables
  const dbClient = new Client({
    user: dbUser,
    host: dbHost,
    password: dbPass,
    port: 5432,
    database: dbName,
  });

  try {
    await dbClient.connect();
    console.log(`Connected to ${dbName} database. Creating tables...`);

    // Create users table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('- users table ready');

    // Create products table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        quantity INTEGER NOT NULL,
        image TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('- products table ready');

    // Create cart table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS cart (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('- cart table ready');

    // Create orders table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        total DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('- orders table ready');

    // Create order_items table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price DECIMAL(10, 2) NOT NULL
      );
    `);
    console.log('- order_items table ready');

    console.log('✅ All tables have been created successfully!');
    console.log('You can now log in and register normally.');

  } catch (err) {
    console.error('Error creating tables:', err);
  } finally {
    await dbClient.end();
  }
}

setup();
