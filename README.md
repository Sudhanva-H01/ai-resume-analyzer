# AI Resume Analyzer

Upload a resume, get AI-powered feedback. The app analyzes your resume, scores it, and optionally matches it against a job description. Built with Node.js, Gemini AI, and vanilla JavaScript.

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
GEMINI_API_KEY=your_key_here

# Get free API key from https://aistudio.google.com/app/apikey

# Start server
npm start

# Open http://localhost:3000
```
## How to Run Locally

1. Clone the repository
2. Install dependencies:
   npm install
3. Create a .env file and add:
   GEMINI_API_KEY=your_key_here
4. Start the server:
   npm start
5. Open http://localhost:3000

## What It Does

1. **Upload Resume** → Select a PDF
2. **Paste Job Description** (optional) → For job matching
3. **Get Analysis** → Score, strengths, weaknesses, suggestions, match score
4. **Download PDF** → Export the analysis

## How It's Built

**Stack**: Node.js + Express + Vanilla JS + Gemini 2.5 Flash Lite

**Architecture**:
```
Browser (Upload) → Express Server (Validate) → PDF Parser → Gemini API → JSON Response → Frontend Display
```

**Key Files**:
- `server.js` - Express setup
- `routes/analyze.js` - Upload & analysis endpoint
- `utils/parser.js` - Extract text from PDF
- `utils/ai.js` - Call Gemini API with structured prompt
- `public/` - Frontend (HTML, CSS, JS)

## The Prompt That Actually Works

After testing different versions, this is what makes Gemini give useful feedback:

```
You are an expert ATS (Applicant Tracking System) and senior technical recruiter.
Analyze the resume carefully. Be strict and realistic in scoring.

Return ONLY valid JSON:
{
  "score": number (0-100),
  "summary": "brief candidate summary",
  "strengths": ["..."],
  "weaknesses": ["..."],
  "missing_skills": ["..."],
  "suggestions": ["..."],
  "match_score": number or null,
  "section_scores": { "education": 0-100, "skills": 0-100, "projects": 0-100, "experience": 0-100 }
}

If Job Description provided: Compare and set match_score.
If no Job Description: Set match_score to null.
```

**Why this works**: 
- Defining the role ("expert ATS") gave professional feedback
- "Be strict" stopped it from giving 90/100 to average resumes
- Forcing JSON structure prevented parsing issues
- Section scores let users see exactly which areas are weak

## What Actually Worked

✅ **PDF extraction** - pdf-parse library was reliable  
✅ **REST API** - More stable than SDK (tried both)  
✅ **Keyword validation** - Filters out non-resume files before wasting API calls  
✅ **Two-page UI** - Clean separation between upload and results  
✅ **Loading spinner** - Users knew something was happening (faster perceived speed)  
✅ **Auto-delete uploads** - Privacy + no disk bloat  

## Issues I Hit & How I Fixed Them

### 1. Gemini Model Doesn't Exist
**Error**: `models/gemini-1.5-flash is not found`

**What I did**: Researched Google's API docs, switched from SDK to REST API, used `gemini-2.5-flash-lite`

### 2. API Key Hardcoded 
**Error**: Security issue + couldn't access from frontend

**What I did**: Used `dotenv` package, stored key in `.env`, only access server-side

### 3. Gemini Returns Markdown-Wrapped JSON
**Error**: `` ```json { ... } ``` `` broke JSON parsing

**What I did**: Strip backticks with regex: `text.replace(/```json|```/g, "")`

### 4. Form Didn't Reset Properly
**Error**: File input still showed old filename after clicking "Back"

**What I did**: Explicitly clear file input: `fileInput.value = ""`

### 5. Scores Way Too High (86-90 average)
**Error**: Feedback wasn't aligned with resume quality

**What I did**: Added "Be strict and realistic" rule to prompt, tested with bad resumes

### 6. Files Piling Up in /uploads/
**Error**: Privacy concern + wasted space

**What I did**: Delete file after analysis using finally block with error checking

### 7. PDF Download Didn't Work  
**Error**: Button clicked but nothing happened

**What I did**: Built `/analyze/download` endpoint with pdfkit + proper HTTP headers

## Why I Made Certain Choices

- **REST API over SDK** - Simpler, more reliable, easier to debug
- **Gemini over OpenAI** - Free tier actually works, costs <$0.01 per analysis
- **Two-page UI** - Users focus on one task at a time
- **Server-side AI calls** - Never expose API key
- **Form validation** - Stop bad uploads before hitting the server

## AI in This Project

I used ChatGPT as a thinking partner:
- When stuck on architecture, I'd describe the problem
- For debugging, I'd explain the error and get debugging suggestions
- For prompts, I got feedback on structure and I tested variations
- I wrote all the code myself after understanding what needed doing

## Assumptions I Made

- Resumes are in standard PDF format (not scanned images)
- Tech role evaluation (might not work as well for other industries)
- English only resumes
- No user accounts needed (this is a demo)
- ~3-5 second wait time acceptable for AI analysis

## Limitations

- PDF extraction fails on scanned docs (no OCR)
- Keyword validation might miss unconventional resume formats
- Scoring assumes tech industry standards
- No analysis history (files auto-deleted)
- No batch processing

## Improvements I'd Add With More Time

**Short term**:
- Support Word/DOCX files (need python-docx or other library)
- Add industry/role selection for better scoring calibration
- Store analysis history (needs database)
- Add user authentication

**Medium term**:
- OCR for scanned PDFs (Tesseract.js)
- Keyword highlighting in resume
- Compare multiple resumes side-by-side
- Email analysis reports instead of download
- API rate limiting and usage tracking

**Long term**:

- Add batch processing for bulk analysis
- Dashboard showing common resume weaknesses across users
- Integrate with job boards (LinkedIn, Indeed APIs)
- ML model to detect resume sections automatically


```

## Resources

- Gemini API Docs: https://ai.google.dev/docs
- Get Free API Key: https://aistudio.google.com/app/apikey
- Express.js: https://expressjs.com/
- MDN Web Docs: https://developer.mozilla.org/