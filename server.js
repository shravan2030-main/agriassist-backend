require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// CORS - allow frontend (set FRONTEND_URL env var in production)
const allowedOrigins = [
  "http://localhost:8080",
  "http://localhost:5173",
  "http://localhost:3000",
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Existing Routes (E-commerce - requires PostgreSQL) ─────────────────────
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

// ─── New Routes (JSON-based - no database needed) ───────────────────────────
app.use("/api/disease", require("./routes/diseaseRoutes"));
app.use("/api/diseases", require("./routes/diseaseRoutes"));
app.use("/api/education", require("./routes/educationRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));
app.use("/api/crop-recommendation", require("./routes/cropRoutes"));

// Translation endpoint
const translationService = require("./services/translationService");
app.get("/api/translations", translationService.getAllTranslations);
app.get("/api/translations/:lang", translationService.getTranslations);

// Health check
app.get("/", (req, res) => {
  res.json({
    name: "AgriAssist API",
    status: "Running 🚜",
    endpoints: {
      disease: "/api/disease/predict (POST), /api/diseases (GET), /api/disease/:name (GET)",
      education: "/api/education (GET), /api/education/disease/:disease (GET)",
      chatbot: "/api/chatbot (POST)",
      cropRecommendation: "/api/crop-recommendation (POST), /api/crop-recommendation/options (GET)",
      translations: "/api/translations (GET), /api/translations/:lang (GET)",
      ecommerce: "/api/products, /api/cart, /api/orders, /api/auth",
    },
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log("\n" + "=".repeat(60));
  console.log("  🌱 AgriAssist Backend API");
  console.log(`  Running on http://localhost:${PORT}`);
  console.log("  Disease model proxy: " + (process.env.FLASK_MODEL_URL || "http://localhost:5000"));
  console.log("=".repeat(60) + "\n");
});