const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const diseaseController = require("../controllers/diseaseController");

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `disease_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 16 * 1024 * 1024 }, // 16MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|bmp|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

// POST /api/disease/predict - Upload image and predict
router.post("/predict", upload.single("file"), diseaseController.predictDisease);

// GET /api/disease/:name - Get disease info by name
router.get("/:name", diseaseController.getDiseaseByName);

// GET /api/diseases - List all diseases
router.get("/", diseaseController.getAllDiseases);

module.exports = router;
