const path = require("path");
const fs = require("fs");

// Load education data
const educationPath = path.join(__dirname, "../data/education.json");
const educationContent = JSON.parse(fs.readFileSync(educationPath, "utf-8"));

/**
 * GET /api/education
 * Get all education content, optionally filtered by disease or type
 */
exports.getEducationContent = (req, res) => {
  try {
    let results = [...educationContent];
    const { disease, type, search } = req.query;

    if (disease) {
      results = results.filter(
        (e) => e.disease && e.disease.toLowerCase() === disease.toLowerCase()
      );
    }

    if (type && type !== "all") {
      results = results.filter(
        (e) => e.type.toLowerCase() === type.toLowerCase()
      );
    }

    if (search) {
      const q = search.toLowerCase();
      results = results.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (e.disease && e.disease.toLowerCase().includes(q))
      );
    }

    res.json(results);
  } catch (err) {
    console.error("Education content error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * GET /api/education/disease/:disease
 * Get education content for a specific disease
 */
exports.getEducationByDisease = (req, res) => {
  try {
    const disease = decodeURIComponent(req.params.disease);
    const results = educationContent.filter(
      (e) => e.disease && e.disease.toLowerCase() === disease.toLowerCase()
    );
    res.json(results);
  } catch (err) {
    console.error("Education by disease error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
