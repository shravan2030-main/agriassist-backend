const pool = require("../config/db");

// Create order from cart
const createOrder = async (userId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get cart items
    const cartRes = await client.query(
      `SELECT cart.*, products.price
       FROM cart
       JOIN products ON cart.product_id = products.id
       WHERE cart.user_id = $1`,
      [userId]
    );

    if (cartRes.rows.length === 0) {
      throw new Error("Cart is empty");
    }

    // Calculate total
    let total = 0;

    cartRes.rows.forEach((item) => {
      total += item.price * item.quantity;
    });

    // ✅ Create order with status
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, total, "Pending"]
    );

    const orderId = orderRes.rows[0].id;

    // Add order items
    for (let item of cartRes.rows) {
      await client.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    // Clear cart
    await client.query(
      "DELETE FROM cart WHERE user_id = $1",
      [userId]
    );

    await client.query("COMMIT");

    return orderRes.rows[0];

  } catch (err) {
    await client.query("ROLLBACK");
    throw err;

  } finally {
    client.release();
  }
};

// Get user orders
const getOrders = async (userId) => {
  const res = await pool.query(
    "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );

  return res.rows;
};

// Update order status
const updateOrderStatus = async (orderId, status) => {
  const res = await pool.query(
    `UPDATE orders
     SET status = $1
     WHERE id = $2
     RETURNING *`,
    [status, orderId]
  );

  return res.rows[0];
};

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
};