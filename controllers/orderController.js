const orderModel = require("../models/orderModel");

// CHECKOUT
exports.checkout = async (req, res) => {
  try {
    const userId = req.user.id;

    const order = await orderModel.createOrder(userId);

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });

  } catch (err) {
    console.error(err);

    if (err.message === "Cart is empty") {
      return res.status(400).json({ message: "Cart is empty" });
    }

    res.status(500).json({ message: "Server error" });
  }
};

// GET ORDERS
exports.getOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await orderModel.getOrders(userId);

    res.json(orders);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE ORDER STATUS (Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "Status is required",
      });
    }

    const updatedOrder = await orderModel.updateOrderStatus(
      orderId,
      status
    );

    if (!updatedOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};