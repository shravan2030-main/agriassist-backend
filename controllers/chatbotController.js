const path = require("path");
const fs = require("fs");

// Load all data sources for chatbot intelligence
const diseases = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../data/diseases.json"), "utf-8")
);
const products = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../data/products_catalog.json"), "utf-8")
);
const education = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../data/education.json"), "utf-8")
);
const crops = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../data/crops.json"), "utf-8")
);

/**
 * Intent detection via keyword matching
 */
function detectIntent(message) {
  const msg = message.toLowerCase();

  // Greeting
  if (/^(hi|hello|hey|namaste|namaskar)[\s!?.,]*$/i.test(msg)) {
    return { intent: "greeting" };
  }

  // Help
  if (/^(help|what can you do|commands|options)[\s!?.,]*$/i.test(msg)) {
    return { intent: "help" };
  }

  // Disease treatment/cure
  if (/how to (treat|cure|fix|heal|manage|control)|treatment for|cure for|remedy/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "treatment", disease };
  }

  // Disease symptoms
  if (/symptoms? of|signs? of|how to identify|what does .* look like/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "symptoms", disease };
  }

  // Disease causes
  if (/cause[sd]? (of|by)|why does|what causes|reason for/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "causes", disease };
  }

  // Disease prevention
  if (/prevent|avoid|protect|stop .* from|how to keep/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "prevention", disease };
  }

  // Product recommendation
  if (/what (should|can|do) i (use|buy|apply|spray)|product|recommend|suggest|fertilizer|pesticide|fungicide/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "products", disease };
  }

  // Crop recommendation
  if (/what (crop|should i grow|to plant|can i grow)|best crop|crop recommendation|which crop/i.test(msg)) {
    return { intent: "crop_recommendation" };
  }

  // Learning / education
  if (/learn|tutorial|guide|video|article|education|teach/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    return { intent: "education", disease };
  }

  // General disease info
  if (/tell me about|what is|info about|information on|about/i.test(msg)) {
    const disease = findDiseaseInMessage(msg);
    if (disease) return { intent: "disease_info", disease };
  }

  // Check if any disease is mentioned
  const disease = findDiseaseInMessage(msg);
  if (disease) {
    return { intent: "disease_info", disease };
  }

  return { intent: "unknown" };
}

/**
 * Find a disease name mentioned in user message
 */
function findDiseaseInMessage(msg) {
  const lower = msg.toLowerCase();

  // Check against all disease names and keywords
  for (const d of diseases) {
    const nameLower = d.name.toLowerCase();
    const plantLower = d.plant.toLowerCase();

    // Direct name match
    if (lower.includes(nameLower)) return d;

    // Key phrase matching
    const keywords = nameLower.split(" ").filter((w) => w.length > 3);
    const matchCount = keywords.filter((kw) => lower.includes(kw)).length;
    if (matchCount >= 2) return d;

    // Common shorthand matches
    if (lower.includes("early blight") && nameLower.includes("early blight"))
      return d;
    if (lower.includes("late blight") && nameLower.includes("late blight"))
      return d;
    if (lower.includes("leaf mold") && nameLower.includes("leaf mold"))
      return d;
    if (lower.includes("mosaic virus") && nameLower.includes("mosaic virus"))
      return d;
    if (lower.includes("yellow leaf curl") && nameLower.includes("yellow"))
      return d;
    if (lower.includes("septoria") && nameLower.includes("septoria")) return d;
    if (lower.includes("spider mite") && nameLower.includes("spider")) return d;
    if (lower.includes("target spot") && nameLower.includes("target")) return d;
    if (lower.includes("bacterial spot") && nameLower.includes("bacterial spot"))
      return d;
  }

  return null;
}

/**
 * Generate response based on intent
 */
function generateResponse(intent, data) {
  switch (intent) {
    case "greeting":
      return {
        message: "Hello! 🌱 I'm your AgriAssist farming assistant. I can help you with:\n\n• **Disease information** - symptoms, causes, treatment\n• **Product recommendations** - what to use for specific diseases\n• **Crop guidance** - what to grow based on conditions\n• **Learning resources** - articles and videos\n\nJust ask me anything about farming!",
        type: "text",
      };

    case "help":
      return {
        message:
          "Here's what you can ask me:\n\n🔍 **Disease Info**: \"Tell me about Early Blight\"\n💊 **Treatment**: \"How to treat Late Blight?\"\n🛒 **Products**: \"What should I use for Leaf Mold?\"\n🌱 **Crops**: \"What crop should I grow?\"\n📚 **Learning**: \"Learn about Spider Mites\"\n⚠️ **Symptoms**: \"Symptoms of Bacterial Spot\"\n🛡️ **Prevention**: \"How to prevent Mosaic Virus?\"",
        type: "text",
      };

    case "treatment":
      if (!data.disease) {
        return {
          message:
            "I'd be happy to help with treatment! Which disease are you dealing with? For example:\n• Early Blight\n• Late Blight\n• Bacterial Spot\n• Leaf Mold\n• Spider Mites",
          type: "text",
        };
      }
      return {
        message: `## Treatment for ${data.disease.name} 💊\n\n${data.disease.treatment}\n\n---\n*Plant: ${data.disease.plant}*`,
        type: "disease_info",
        disease: {
          name: data.disease.name,
          plant: data.disease.plant,
          treatment: data.disease.treatment,
        },
        relatedProducts: data.products,
      };

    case "symptoms":
      if (!data.disease) {
        return {
          message:
            "Which disease symptoms would you like to know about? Try asking about specific diseases like Early Blight, Late Blight, etc.",
          type: "text",
        };
      }
      return {
        message: `## Symptoms of ${data.disease.name} 🔍\n\n${data.disease.symptoms}\n\n---\n*Plant: ${data.disease.plant}*`,
        type: "disease_info",
        disease: {
          name: data.disease.name,
          plant: data.disease.plant,
          symptoms: data.disease.symptoms,
        },
      };

    case "causes":
      if (!data.disease) {
        return {
          message:
            "Which disease would you like to know the causes of? Mention a specific disease name.",
          type: "text",
        };
      }
      return {
        message: `## Causes of ${data.disease.name} 🧬\n\n${data.disease.causes}\n\n---\n*Plant: ${data.disease.plant}*`,
        type: "disease_info",
        disease: {
          name: data.disease.name,
          plant: data.disease.plant,
          causes: data.disease.causes,
        },
      };

    case "prevention":
      if (!data.disease) {
        return {
          message:
            "Which disease would you like to prevent? Tell me the disease name and I'll share prevention tips.",
          type: "text",
        };
      }
      return {
        message: `## Preventing ${data.disease.name} 🛡️\n\n${data.disease.prevention}\n\n---\n*Plant: ${data.disease.plant}*`,
        type: "disease_info",
        disease: {
          name: data.disease.name,
          plant: data.disease.plant,
          prevention: data.disease.prevention,
        },
      };

    case "products":
      if (!data.disease) {
        return {
          message:
            "Which disease do you need products for? Tell me the disease name and I'll recommend the right products.",
          type: "text",
        };
      }
      if (data.products.length === 0) {
        return {
          message: `I don't have specific product recommendations for ${data.disease.name} right now. Here's the treatment:\n\n${data.disease.treatment}`,
          type: "text",
        };
      }
      return {
        message: `## Recommended Products for ${data.disease.name} 🛒\n\n${data.products.map((p) => `• **${p.name}** - ₹${p.price}\n  ${p.usage}`).join("\n\n")}`,
        type: "products",
        products: data.products,
      };

    case "crop_recommendation":
      return {
        message:
          "For personalized crop recommendations, please use the **Crop Recommendation** page where you can select your soil type, season, and region.\n\nHere are some popular crops:\n\n🌾 **Kharif** (June-Oct): Rice, Maize, Cotton, Groundnut\n❄️ **Rabi** (Oct-Mar): Wheat, Potato, Mustard, Onion\n\nChoose based on your soil type and local climate!",
        type: "text",
      };

    case "education":
      if (!data.disease) {
        return {
          message:
            "Check out our **Learning Center** for articles and videos about farming! You can also ask me about specific diseases to get relevant learning resources.",
          type: "text",
          education: education.slice(0, 5),
        };
      }
      if (data.education.length === 0) {
        return {
          message: `I don't have specific learning resources for ${data.disease.name} yet, but here's what you should know:\n\n${data.disease.treatment}\n\n${data.disease.prevention}`,
          type: "text",
        };
      }
      return {
        message: `## Learning Resources for ${data.disease.name} 📚\n\n${data.education.map((e) => `• **${e.title}** (${e.type})\n  ${e.description}`).join("\n\n")}`,
        type: "education",
        education: data.education,
      };

    case "disease_info":
      if (!data.disease) {
        return {
          message:
            "I couldn't find that disease. Here are the diseases I know about:\n\n" +
            diseases
              .filter((d) => !d.name.includes("Healthy"))
              .map((d) => `• ${d.name}`)
              .join("\n"),
          type: "text",
        };
      }
      return {
        message: `## ${data.disease.name} 🌿\n**Plant:** ${data.disease.plant}\n\n**Symptoms:** ${data.disease.symptoms}\n\n**Causes:** ${data.disease.causes}\n\n**Treatment:** ${data.disease.treatment}\n\n**Prevention:** ${data.disease.prevention}`,
        type: "disease_info",
        disease: data.disease,
        relatedProducts: data.products,
        education: data.education,
      };

    case "unknown":
    default:
      return {
        message:
          "I'm not sure I understand. 🤔 Here's what I can help with:\n\n• Ask about a **disease** (e.g., \"What is Early Blight?\")\n• Ask for **treatment** (e.g., \"How to treat Late Blight?\")\n• Ask for **products** (e.g., \"What should I use for Leaf Mold?\")\n• Ask about **crops** (e.g., \"What crop should I grow?\")\n• Ask for **learning resources** (e.g., \"Learn about Spider Mites\")\n\nTry one of these!",
        type: "text",
      };
  }
}

/**
 * POST /api/chatbot
 * Process user message and return intelligent response
 */
exports.chat = (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const { intent, disease } = detectIntent(message);

    // Gather related data
    let relatedProducts = [];
    let relatedEducation = [];

    if (disease) {
      relatedProducts = products.filter((p) =>
        p.related_diseases.some(
          (rd) => rd.toLowerCase() === disease.name.toLowerCase()
        )
      );
      relatedEducation = education.filter(
        (e) => e.disease && e.disease.toLowerCase() === disease.name.toLowerCase()
      );
    }

    const response = generateResponse(intent, {
      disease,
      products: relatedProducts,
      education: relatedEducation,
    });

    res.json({
      intent,
      ...response,
    });
  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
