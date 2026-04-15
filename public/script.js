const uploadPage = document.getElementById("uploadPage");
const resultPage = document.getElementById("resultPage");
const resultContent = document.getElementById("resultContent");
const loading = document.getElementById("loading");

let latestResult = null;

document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const fileInput = e.target.querySelector('input[type="file"]');
  const file = fileInput.files[0];

  if (!file) {
    alert("Please upload a file.");
    return;
  }

  if (file.type !== "application/pdf") {
    alert("Only PDF files are allowed.");
    return;
  }

  const formData = new FormData(e.target);

  loading.classList.add("active");

  const res = await fetch("/analyze", {
    method: "POST",
    body: formData
  });

  const data = await res.json();

  loading.classList.remove("active");

  if (data.error) {
    alert(data.error);
    return;
  }

  latestResult = data;

  resultContent.innerHTML = `
    <div class="score">${data.score}</div>

    <div class="result-section">
      <h3>Summary</h3>
      <p>${data.summary}</p>
    </div>

    <div class="result-section">
      <h3>Match Score</h3>
      <p>${data.match_score ?? "N/A"}</p>
    </div>

    <div class="result-section">
      <h3>Strengths</h3>
      <ul>${data.strengths.map(s => `<li>${s}</li>`).join("")}</ul>
    </div>

    <div class="result-section">
      <h3>Weaknesses</h3>
      <ul>${data.weaknesses.map(w => `<li>${w}</li>`).join("")}</ul>
    </div>

    <div class="result-section">
      <h3>Missing Skills</h3>
      <ul>${data.missing_skills.map(m => `<li>${m}</li>`).join("")}</ul>
    </div>

    <div class="result-section">
      <h3>Suggestions</h3>
      <ul>${data.suggestions.map(s => `<li>${s}</li>`).join("")}</ul>
    </div>

    <button onclick="downloadPDF()">Download PDF</button>
  `;

  uploadPage.classList.remove("active");
  resultPage.classList.add("active");
});

function goBack() {
  resultPage.classList.remove("active");
  uploadPage.classList.add("active");

  const form = document.getElementById("uploadForm");
  form.reset();

  const fileInput = form.querySelector('input[type="file"]');
  fileInput.value = "";

  resultContent.innerHTML = "";
  latestResult = null;
}

async function downloadPDF() {
  if (!latestResult) {
    alert("No data to download");
    return;
  }

  const res = await fetch("/analyze/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(latestResult)
  });

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "resume-analysis.pdf";
  a.click();
}