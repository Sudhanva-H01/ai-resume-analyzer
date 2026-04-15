const axios = require("axios");
require("dotenv").config();

module.exports = async function analyzeWithAI(resumeText, jobDesc = "") {
  try {
    const prompt = `
You are an expert ATS (Applicant Tracking System) and senior technical recruiter.

Analyze the following resume carefully and provide a detailed evaluation.

Return ONLY valid JSON. Do NOT include explanations, markdown, or extra text.

JSON format:
{
  "score": number (0-100),
  "summary": "3-4 line professional summary of the candidate",
  "strengths": ["point 1", "point 2", "point 3"],
  "weaknesses": ["point 1", "point 2"],
  "missing_skills": ["skill 1", "skill 2"],
  "suggestions": ["actionable improvement 1", "actionable improvement 2"],
  "match_score": number (0-100) or null,
  "section_scores": {
    "education": number (0-100),
    "skills": number (0-100),
    "projects": number (0-100),
    "experience": number (0-100)
  }
}

Evaluation Rules:
- Be strict and realistic in scoring (do NOT give high scores easily)
- Assume industry standards for software/tech roles
- Identify missing tools, technologies, and measurable impact
- Highlight lack of metrics (e.g., % improvement, results)
- Detect weak phrasing (e.g., "worked on", "helped with")
- Suggest strong action verbs and quantification
- Check if resume is ATS-friendly (keywords, formatting, clarity)

If a Job Description is provided:
- Compare resume against it
- Identify skill gaps
- Calculate match_score based on relevance

If no Job Description:
- Set match_score to null

Resume:
${resumeText}

Job Description:
${jobDesc}
`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      }
    );

    let text =
      response.data.candidates[0].content.parts[0].text;

    // Clean markdown if exists
    text = text.replace(/```json|```/g, "").trim();

    try {
      return JSON.parse(text);
    } catch {
      return {
        error: "Invalid JSON",
        raw: text
      };
    }

  } catch (error) {
    console.error("Gemini REST Error:", error.response?.data || error.message);
    return { error: "Gemini API failed" };
  }
};