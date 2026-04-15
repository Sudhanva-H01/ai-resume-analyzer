const fs = require("fs");
const pdfParse = require("pdf-parse");

async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);

    let text = pdfData.text;

    text = text
      .replace(/\n\s*\n/g, "\n")
      .replace(/\s+/g, " ")
      .trim();

    return text;

  } catch (error) {
    console.error("PDF Parsing Error:", error);
    throw new Error("Failed to extract text");
  }
}

module.exports = extractTextFromPDF;