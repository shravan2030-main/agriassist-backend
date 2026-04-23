const express = require("express");
const router = express.Router();
const cropController = require("../controllers/cropController");

// POST /api/crop-recommendation - Get recommendations
router.post("/", cropController.getRecommendation);

// GET /api/crop-recommendation/options - Get filter options
router.get("/options", cropController.getOptions);

module.exports = router;
