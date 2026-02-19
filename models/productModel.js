const pool = require("../config/db");

// Add product
const createProduct = async (userId, name, price, quantity, image) => {
  const result = await pool.query(
    `INSERT INTO products (user_id, name, price, quantity, image)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, name, price, quantity, image]
  );

  return result.rows[0];
};

// Get all products
const getAllProducts = async () => {
  const result = await pool.query(
    `SELECT products.*, users.name AS farmer_name
     FROM products
     JOIN users ON products.user_id = users.id
     ORDER BY products.created_at DESC`
  );

  return result.rows;
};

// Get products by user
const getProductsByUser = async (userId) => {
  const result = await pool.query(
    "SELECT * FROM products WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );

  return result.rows;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductsByUser,
};