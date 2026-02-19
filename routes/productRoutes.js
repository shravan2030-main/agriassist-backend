const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const auth = require("../middleware/authMiddleware");

// Routes
router.post("/", auth, productController.addProduct);      // Add
router.get("/", productController.getProducts);            // All
router.get("/my", auth, productController.getMyProducts);  // My

module.exports = router;