/**
 * DecodeLabs Project 4 — Frontend
 * "Sensory Interface": sends requests, receives JSON, updates the DOM.
 *
 * Demonstrates every requirement from the training deck:
 *  - fetch() with method/headers/body (The Native Skeleton)
 *  - async/await instead of .then() chains (The Modern Mechanism)
 *  - response.ok status checking before parsing (Diagnostic Vocabulary)
 *  - JSON.stringify / response.json() (The Border Crossing)
 *  - try/catch/finally defensive programming (The Shield)
 *  - DOM injection via textContent, never innerHTML (UI Injection / XSS safety)
 */

const API_BASE = "http://localhost:4000/api";

const els = {
  list: document.getElementById("internList"),
  loading: document.getElementById("loadingState"),
  error: document.getElementById("errorState"),
  errorDetail: document.getElementById("errorDetail"),
  empty: document.getElementById("emptyState"),
  form: document.getElementById("internForm"),
  submitBtn: document.getElementById("submitBtn"),
  formMessage: document.getElementById("formMessage"),
  refreshBtn: document.getElementById("refreshBtn"),
  retryBtn: document.getElementById("retryBtn"),
  statusDot: document.getElementById("statusDot"),
  statusText: document.getElementById("statusText"),
};

/* ---------- UI state helpers ---------- */

function setLoading(isLoading) {
  els.loading.classList.toggle("hidden", !isLoading);
  if (isLoading) {
    els.error.classList.add("hidden");
    els.empty.classList.add("hidden");
  }
}

function setError(message) {
  els.error.classList.remove("hidden");
  els.errorDetail.textContent = message;
}

function clearError() {
  els.error.classList.add("hidden");
}

function setConnectionStatus(online) {
  els.statusDot.classList.toggle("online", online);
  els.statusDot.classList.toggle("offline", !online);
  els.statusText.textContent = online ? "Backend connected" : "Backend unreachable";
}

/* ---------- Core fetch wrapper ----------
 * Centralizes the "check response.ok before parsing" rule from the
 * HTTP Status Codes slide, instead of repeating it in every call site.
 */
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  // 204 No Content has no body to parse
  if (response.status === 204) return null;

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error("Server returned an unreadable response.");
  }

  if (!response.ok) {
    // Surfaces 4xx/5xx messages from the backend instead of a generic crash
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }

  return body;
}

/* ---------- Rendering (DOM injection, IPO Stage 3) ---------- */

function renderInterns(interns) {
  els.list.innerHTML = ""; // clearing is fine; we never inject raw HTML for user data

  if (!interns.length) {
    els.empty.classList.remove("hidden");
    return;
  }
  els.empty.classList.add("hidden");

  interns.forEach((intern) => {
    const li = document.createElement("li");
    li.className = "intern-card";

    const meta = document.createElement("div");
    meta.className = "meta";

    const name = document.createElement("strong");
    name.textContent = intern.name; // textContent, not innerHTML -> XSS-safe

    const email = document.createElement("span");
    email.textContent = intern.email;

    meta.appendChild(name);
    meta.appendChild(email);

    const actions = document.createElement("div");
    actions.className = "actions";

    const badge = document.createElement("span");
    badge.className = "role-badge";
    badge.textContent = intern.role;

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", () => deleteIntern(intern.id));

    actions.appendChild(badge);
    actions.appendChild(delBtn);

    li.appendChild(meta);
    li.appendChild(actions);
    els.list.appendChild(li);
  });
}

/* ---------- Actions ---------- */

// GET /api/interns
async function loadInterns() {
  setLoading(true);
  clearError();
  try {
    const result = await apiRequest("/interns");
    renderInterns(result.data);
    setConnectionStatus(true);
  } catch (err) {
    setError(err.message);
    setConnectionStatus(false);
  } finally {
    setLoading(false);
  }
}

// POST /api/interns
async function addIntern(intern) {
  els.submitBtn.disabled = true;
  els.submitBtn.textContent = "Adding…";
  els.formMessage.textContent = "";
  els.formMessage.className = "message";

  try {
    await apiRequest("/interns", {
      method: "POST",
      body: JSON.stringify(intern),
    });
    els.formMessage.textContent = "Intern added successfully.";
    els.formMessage.classList.add("success");
    els.form.reset();
    await loadInterns();
  } catch (err) {
    els.formMessage.textContent = err.message;
    els.formMessage.classList.add("error");
  } finally {
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = "Add intern";
  }
}

// DELETE /api/interns/:id
async function deleteIntern(id) {
  try {
    await apiRequest(`/interns/${id}`, { method: "DELETE" });
    await loadInterns();
  } catch (err) {
    setError(err.message);
  }
}

/* ---------- Event wiring ---------- */

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const intern = {
    name: document.getElementById("name").value.trim(),
    role: document.getElementById("role").value.trim(),
    email: document.getElementById("email").value.trim(),
  };
  addIntern(intern);
});

els.refreshBtn.addEventListener("click", loadInterns);
els.retryBtn.addEventListener("click", loadInterns);

// Initial load on page open
loadInterns();
