const cartModel = require("../models/cartModel");

// ADD TO CART
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const userId = req.user.id;

    const item = await cartModel.addToCart(
      userId,
      productId,
      quantity
    );

    res.status(201).json({
      message: "Added to cart",
      item,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET CART
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await cartModel.getCart(userId);

    res.json(cart);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// REMOVE
exports.removeItem = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;

    await cartModel.removeItem(id, userId);

    res.json({ message: "Removed from cart" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};