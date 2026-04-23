const path = require("path");
const fs = require("fs");

// Load crop data
const cropsPath = path.join(__dirname, "../data/crops.json");
const crops = JSON.parse(fs.readFileSync(cropsPath, "utf-8"));

/**
 * POST /api/crop-recommendation
 * Get crop recommendations based on soil, season, region
 */
exports.getRecommendation = (req, res) => {
  try {
    const { soil_type, season, region } = req.body;
    const lang = req.query.lang || req.body.lang || "en";

    let results = [...crops];

    // Filter by soil type
    if (soil_type) {
      results = results.filter(
        (c) => c.soil_type.toLowerCase() === soil_type.toLowerCase()
      );
    }

    // Filter by season
    if (season) {
      results = results.filter(
        (c) => c.season.toLowerCase() === season.toLowerCase()
      );
    }

    // Filter by region
    if (region) {
      results = results.filter(
        (c) =>
          c.region.toLowerCase() === region.toLowerCase() ||
          c.region.toLowerCase() === "all india"
      );
    }

    // Apply language-specific descriptions
    if (lang !== "en") {
      results = results.map((c) => ({
        ...c,
        description:
          lang === "hi"
            ? c.description_hi || c.description
            : lang === "mr"
              ? c.description_mr || c.description
              : c.description,
      }));
    }

    res.json({
      count: results.length,
      filters: { soil_type, season, region },
      recommendations: results,
    });
  } catch (err) {
    console.error("Crop recommendation error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * GET /api/crop-recommendation/options
 * Get available filter options
 */
exports.getOptions = (req, res) => {
  const soilTypes = [...new Set(crops.map((c) => c.soil_type))].sort();
  const seasons = [...new Set(crops.map((c) => c.season))].sort();
  const regions = [...new Set(crops.map((c) => c.region))].sort();

  res.json({ soilTypes, seasons, regions });
};
