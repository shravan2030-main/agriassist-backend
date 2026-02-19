const pool = require("../config/db");

// Add or update cart
const addToCart = async (userId, productId, quantity) => {
  // Check if already in cart
  const existing = await pool.query(
    "SELECT * FROM cart WHERE user_id = $1 AND product_id = $2",
    [userId, productId]
  );

  if (existing.rows.length > 0) {
    // Update quantity
    const result = await pool.query(
      `UPDATE cart
       SET quantity = quantity + $1
       WHERE user_id = $2 AND product_id = $3
       RETURNING *`,
      [quantity, userId, productId]
    );

    return result.rows[0];
  }

  // Insert new
  const result = await pool.query(
    `INSERT INTO cart (user_id, product_id, quantity)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, productId, quantity]
  );

  return result.rows[0];
};

// Get cart
const getCart = async (userId) => {
  const result = await pool.query(
    `SELECT cart.*, products.name, products.price, products.image
     FROM cart
     JOIN products ON cart.product_id = products.id
     WHERE cart.user_id = $1`,
    [userId]
  );

  return result.rows;
};

// Remove item
const removeItem = async (id, userId) => {
  await pool.query(
    "DELETE FROM cart WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
};

module.exports = {
  addToCart,
  getCart,
  removeItem,
};