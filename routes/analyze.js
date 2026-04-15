const express = require("express");
const multer = require("multer");
const fs = require("fs");

const extractTextFromPDF = require("../utils/parser");
const analyzeWithAI = require("../utils/ai");

const router = express.Router();


const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    // ✅ Allow only PDF
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"), false);
    }
    cb(null, true);
  }
});


function isResume(text) {
  const keywords = [
    "education",
    "skills",
    "experience",
    "projects",
    "internship",
    "university",
    "college",
    "email",
    "phone"
  ];

  const lowerText = text.toLowerCase();

  let matchCount = 0;

  keywords.forEach(word => {
    if (lowerText.includes(word)) {
      matchCount++;
    }
  });

  return matchCount >= 3; 
}


router.post("/", upload.single("resume"), async (req, res) => {
  let filePath = "";

  try {
    
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    filePath = req.file.path;
    const jobDesc = req.body.jobDesc || "";

    const resumeText = await extractTextFromPDF(filePath);

    
    if (!isResume(resumeText)) {
      return res.status(400).json({
        error: "Uploaded file does not appear to be a valid resume."
      });
    }

   
    const result = await analyzeWithAI(resumeText, jobDesc);

    res.json(result);

  } catch (error) {
    console.error("Analyze Error:", error);

    
    if (error.message === "Only PDF files are allowed") {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: "Server error" });

  } finally {
  
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

const generatePDF = require("../utils/pdfGenerator");

router.post("/download", (req, res) => {
  try {
    const data = req.body;

    if (!data || !data.score) {
      return res.status(400).json({ error: "Invalid data" });
    }

    generatePDF(data, res);
  } catch (error) {
    console.error("PDF Error:", error);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

module.exports = router;