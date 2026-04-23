const path = require("path");
const fs = require("fs");

// Load translations
const translationsPath = path.join(__dirname, "../data/translations.json");
const translations = JSON.parse(fs.readFileSync(translationsPath, "utf-8"));

/**
 * GET /api/translations/:lang
 * Get all UI translations for a language
 */
exports.getTranslations = (req, res) => {
  const lang = req.params.lang || "en";
  const t = translations[lang] || translations["en"];
  res.json(t);
};

/**
 * GET /api/translations
 * Get all translations for all languages
 */
exports.getAllTranslations = (req, res) => {
  res.json(translations);
};
