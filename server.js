const express = require("express");
const cors = require("cors");
const analyzeRoute = require("./routes/analyze");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/analyze", analyzeRoute);

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});


