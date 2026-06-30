# Intern Tracker — DecodeLabs Project 4 (Frontend & Backend Integration)

A complete full-stack app demonstrating every requirement from the Project 4 brief:
sending requests from frontend to backend, displaying dynamic data on the UI, and
handling errors and responses gracefully.

## Stack
- **Backend:** Node.js + Express — a REST API (`/api/interns`) following proper
  HTTP verbs (GET/POST/PATCH/DELETE), status codes, and CORS.
- **Frontend:** Plain HTML/CSS/JS — no framework, so the `fetch()` + `async/await`
  flow is fully visible and easy to explain in a viva/demo.

## Why this maps to the training deck
| Deck concept | Where it lives |
|---|---|
| I-P-O architecture | `index.html` (Input) → `server.js` (Process) → `app.js` render (Output) |
| RESTful HTTP methods + idempotency | All routes in `server.js` |
| CORS | `app.use(cors())` in `server.js` |
| async/await over `.then()` chains | every function in `app.js` |
| `fetch()` API (endpoint, config, headers, payload) | `apiRequest()` in `app.js` |
| HTTP status codes / `response.ok` | `apiRequest()` checks `response.ok` before parsing |
| JSON parsing/serialization | `JSON.stringify()` on send, `response.json()` on receive |
| try/catch/finally defensive programming | `loadInterns()`, `addIntern()`, `deleteIntern()` |
| DOM injection via `textContent` (XSS-safe) | `renderInterns()` |

## Run it locally

### 1. Start the backend
```bash
cd backend
npm install
npm start
```
This starts the API at `http://localhost:4000`.

### 2. Open the frontend
Just open `frontend/index.html` directly in your browser (double-click it, or
use a tool like VS Code's "Live Server" extension). It talks to the backend at
`http://localhost:4000/api`.

> If you change the backend port, update `API_BASE` at the top of `frontend/app.js`.

## API reference

| Method | Endpoint | Description | Idempotent |
|---|---|---|---|
| GET | `/api/interns` | List all interns | ✅ |
| GET | `/api/interns/:id` | Get one intern | ✅ |
| POST | `/api/interns` | Create an intern | ❌ |
| PATCH | `/api/interns/:id` | Partially update an intern | ❌ |
| DELETE | `/api/interns/:id` | Remove an intern | ✅ |

## Testing error handling
Try these to see the frontend's defensive programming in action:
- Stop the backend, then click **Refresh** on the frontend → shows the error box with a Retry button.
- Submit the form with empty fields → backend returns `400`, frontend shows the message inline.
- Visit `http://localhost:4000/api/crash-test` directly → returns a simulated `500` error.

## Folder structure
```
intern-tracker/
├── backend/
│   ├── server.js
│   └── package.json
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```
