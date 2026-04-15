const PDFDocument = require("pdfkit");

function generatePDF(data, res) {
  const doc = new PDFDocument();

  // Set headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=resume-analysis.pdf"
  );

  doc.pipe(res);

  // Title
  doc.fontSize(20).text("Resume Analysis Report", { align: "center" });
  doc.moveDown();

  // Score
  doc.fontSize(16).text(`Score: ${data.score}`);
  doc.text(`Match Score: ${data.match_score ?? "N/A"}`);
  doc.moveDown();

  // Summary
  doc.fontSize(14).text("Summary:");
  doc.fontSize(12).text(data.summary);
  doc.moveDown();

  // Helper function
  const addList = (title, items) => {
    doc.fontSize(14).text(title);
    doc.moveDown(0.5);
    items.forEach((item, i) => {
      doc.fontSize(12).text(`${i + 1}. ${item}`);
    });
    doc.moveDown();
  };

  addList("Strengths", data.strengths || []);
  addList("Weaknesses", data.weaknesses || []);
  addList("Missing Skills", data.missing_skills || []);
  addList("Suggestions", data.suggestions || []);

  doc.end();
}

module.exports = generatePDF;