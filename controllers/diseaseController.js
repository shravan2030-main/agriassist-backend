const path = require("path");
const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");

// Load disease data from JSON
const diseasesPath = path.join(__dirname, "../data/diseases.json");
const diseases = JSON.parse(fs.readFileSync(diseasesPath, "utf-8"));

// Load products catalog
const productsPath = path.join(__dirname, "../data/products_catalog.json");
const productsCatalog = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

// Load education content
const educationPath = path.join(__dirname, "../data/education.json");
const educationContent = JSON.parse(fs.readFileSync(educationPath, "utf-8"));
const FLASK_URL = "http://127.0.0.1:5000"; // Fixed IPv6 mapping bug and bypasses .env cache

/**
 * Normalize model class name to match disease DB name
 * e.g. "Potato - Early blight" or "Potato___Early_blight" → "Potato Early Blight"
 */
function normalizeDiseaseName(raw) {
  return raw
    .replace(/__+/g, " ")
    .replace(/_/g, " ")
    .replace(/ - /g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Find disease in our database by matching model output
 */
function findDisease(predictionName) {
  const normalized = normalizeDiseaseName(predictionName).toLowerCase();

  // Try exact match on model_class first
  let match = diseases.find(
    (d) => d.model_class.toLowerCase() === predictionName.toLowerCase()
  );
  if (match) return match;

  // Try match on normalized name
  match = diseases.find(
    (d) => d.name.toLowerCase() === normalized
  );
  if (match) return match;

  // Fuzzy: find best partial match
  match = diseases.find((d) => {
    const dName = d.name.toLowerCase();
    return normalized.includes(dName) || dName.includes(normalized);
  });

  return match || null;
}

/**
 * Get disease info with language support
 */
function getDiseaseInfo(disease, lang = "en") {
  if (!disease) return null;

  const info = {
    name: disease.name,
    plant: disease.plant,
    symptoms: disease.symptoms,
    causes: disease.causes,
    treatment: disease.treatment,
    prevention: disease.prevention,
  };

  // Apply translations if available
  if (lang === "hi") {
    info.symptoms = disease.symptoms_hi || disease.symptoms;
    info.causes = disease.causes_hi || disease.causes;
    info.treatment = disease.treatment_hi || disease.treatment;
    info.prevention = disease.prevention_hi || disease.prevention;
  } else if (lang === "mr") {
    info.symptoms = disease.symptoms_mr || disease.symptoms;
    info.causes = disease.causes_mr || disease.causes;
    info.treatment = disease.treatment_mr || disease.treatment;
    info.prevention = disease.prevention_mr || disease.prevention;
  }

  return info;
}

/**
 * POST /api/disease/predict
 * Upload image → proxy to Flask model → enrich with DB
 */
exports.predictDisease = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const lang = req.query.lang || req.body.lang || "en";

    // Proxy image to Flask model
    const formData = new FormData();
    formData.append("file", fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    let modelResponse;
    try {
      modelResponse = await axios.post(`${FLASK_URL}/predict`, formData, {
        headers: formData.getHeaders(),
        timeout: 30000,
      });
    } catch (flaskError) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(503).json({
        error: "Disease detection model is not available",
        message: "Please ensure the Flask model server is running on " + FLASK_URL,
      });
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    const prediction = modelResponse.data;

    // Check if model returned invalid plant error
    if (prediction.error || !prediction.is_valid_plant) {
      return res.status(422).json(prediction);
    }

    // Extract disease name from model response
    const diseaseName = prediction.step_2_disease_type?.prediction || "";
    const disease = findDisease(diseaseName);

    // Enrich with disease info
    const diseaseInfo = getDiseaseInfo(disease, lang);

    // Find related products
    const relatedProducts = disease
      ? productsCatalog.filter((p) =>
          p.related_diseases.some(
            (rd) => rd.toLowerCase() === disease.name.toLowerCase()
          )
        )
      : [];

    // Find related education
    const relatedEducation = disease
      ? educationContent.filter(
          (e) =>
            e.disease &&
            e.disease.toLowerCase() === disease.name.toLowerCase()
        )
      : [];

    res.json({
      prediction,
      disease: diseaseInfo,
      products: relatedProducts,
      education: relatedEducation,
    });
  } catch (err) {
    console.error("Disease prediction error:", err.message);
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: "Server error during disease prediction" });
  }
};

/**
 * GET /api/disease/:name
 * Get enriched disease info by name
 */
exports.getDiseaseByName = (req, res) => {
  const lang = req.query.lang || "en";
  const name = decodeURIComponent(req.params.name);
  const disease = findDisease(name);

  if (!disease) {
    return res.status(404).json({ error: "Disease not found" });
  }

  const info = getDiseaseInfo(disease, lang);

  // Related products & education
  const relatedProducts = productsCatalog.filter((p) =>
    p.related_diseases.some(
      (rd) => rd.toLowerCase() === disease.name.toLowerCase()
    )
  );

  const relatedEducation = educationContent.filter(
    (e) =>
      e.disease && e.disease.toLowerCase() === disease.name.toLowerCase()
  );

  res.json({
    disease: info,
    products: relatedProducts,
    education: relatedEducation,
  });
};

/**
 * GET /api/diseases
 * List all diseases
 */
exports.getAllDiseases = (req, res) => {
  const lang = req.query.lang || "en";
  const all = diseases.map((d) => getDiseaseInfo(d, lang));
  res.json(all);
};
