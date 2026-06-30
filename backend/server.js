/**
 * DecodeLabs Project 4 — Backend
 * "Cognitive Vault": receives requests, processes them, returns JSON.
 *
 * Implements the HTTP Method Diagnostic Matrix from the training deck:
 *   GET    /api/interns        -> Retrieve data        (idempotent)
 *   POST   /api/interns        -> Create resource       (not idempotent)
 *   PUT    /api/interns/:id    -> Replace resource      (idempotent)
 *   PATCH  /api/interns/:id    -> Partial update         (not idempotent)
 *   DELETE /api/interns/:id    -> Remove resource        (idempotent)
 *
 * Follows REST naming (nouns, not verbs: /api/interns not /getInterns)
 * and proper HTTP status codes (200/201/204/400/404/500).
 */

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

// --- Middleware ---
app.use(cors()); // Solves the CORS barrier described in the deck (Access-Control-Allow-Origin)
app.use(express.json()); // Parses incoming JSON bodies (the "Border Crossing")

// --- In-memory "database" (Cognitive Vault) ---
let interns = [
  { id: 1, name: "Aanya Sharma", role: "Frontend Intern", email: "aanya@decodelabs.tech" },
  { id: 2, name: "Rohit Verma", role: "Backend Intern", email: "rohit@decodelabs.tech" },
  { id: 3, name: "Meera Iyer", role: "Full Stack Intern", email: "meera@decodelabs.tech" },
];
let nextId = 4;

// Small helper to simulate real-world network latency (so the loading state is visible)
const simulateLatency = (req, res, next) => setTimeout(next, 400);
app.use(simulateLatency);

// --- Routes ---

// GET /api/interns -> Retrieve all interns
app.get("/api/interns", (req, res) => {
  res.status(200).json({ success: true, data: interns });
});

// GET /api/interns/:id -> Retrieve a single intern
app.get("/api/interns/:id", (req, res) => {
  const intern = interns.find((i) => i.id === Number(req.params.id));
  if (!intern) {
    return res.status(404).json({ success: false, error: "Intern not found" });
  }
  res.status(200).json({ success: true, data: intern });
});

// POST /api/interns -> Create a new intern (not idempotent)
app.post("/api/interns", (req, res) => {
  const { name, role, email } = req.body;

  // 400 Bad Request: basic validation, mirrors "4xx Client Error" matrix
  if (!name || !role || !email) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields: name, role, and email are all required.",
    });
  }

  const newIntern = { id: nextId++, name, role, email };
  interns.push(newIntern);
  res.status(201).json({ success: true, data: newIntern }); // 201 Created
});

// PATCH /api/interns/:id -> Partial update (not idempotent)
app.patch("/api/interns/:id", (req, res) => {
  const intern = interns.find((i) => i.id === Number(req.params.id));
  if (!intern) {
    return res.status(404).json({ success: false, error: "Intern not found" });
  }
  Object.assign(intern, req.body);
  res.status(200).json({ success: true, data: intern });
});

// DELETE /api/interns/:id -> Remove resource (idempotent)
app.delete("/api/interns/:id", (req, res) => {
  const index = interns.findIndex((i) => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Intern not found" });
  }
  interns.splice(index, 1);
  res.status(204).send(); // 204 No Content
});

// Deliberate 500 demo route, useful for testing the frontend's error handling
app.get("/api/crash-test", (req, res) => {
  res.status(500).json({ success: false, error: "Simulated Internal Server Error" });
});

// Fallback for unknown routes -> 404
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`✅ DecodeLabs Intern Tracker backend running at http://localhost:${PORT}`);
});
