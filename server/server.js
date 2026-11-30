require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
const dir = path.join(__dirname, "data");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
for (const file of ["tokens.json", "history.json"]) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) fs.writeFileSync(p, "[]");
}
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api", require("./routes/notification"));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});
const port = process.env.PORT || 5000;
app.listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);
