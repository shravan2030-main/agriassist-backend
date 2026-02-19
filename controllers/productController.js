const productModel = require("../models/productModel");

// ADD PRODUCT (Farmer)
exports.addProduct = async (req, res) => {
  try {
    // Only farmers allowed
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can add products",
      });
    }

    const { name, price, quantity, image } = req.body;

    const userId = req.user.id;

    const product = await productModel.createProduct(
      userId,
      name,
      price,
      quantity,
      image
    );

    res.status(201).json({
      message: "Product added",
      product,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL PRODUCTS (Public)
exports.getProducts = async (req, res) => {
  try {
    const products = await productModel.getAllProducts();

    res.json(products);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET MY PRODUCTS (Farmer)
exports.getMyProducts = async (req, res) => {
  try {
    const userId = req.user.id;

    const products = await productModel.getProductsByUser(userId);

    res.json(products);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};