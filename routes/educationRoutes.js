const express = require("express");
const router = express.Router();
const educationController = require("../controllers/educationController");

// GET /api/education - All content (with optional ?disease=&type=&search= filters)
router.get("/", educationController.getEducationContent);

// GET /api/education/disease/:disease - Get by disease
router.get("/disease/:disease", educationController.getEducationByDisease);

module.exports = router;
