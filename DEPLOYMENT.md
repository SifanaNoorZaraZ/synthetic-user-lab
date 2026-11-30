# Synthetic User Lab — Deployment Guide

> **Full-stack AI research platform.** FastAPI backend + React/Vite frontend.

---

## Architecture

```
┌─────────────────────────────┐       ┌──────────────────────────────┐
│   React / Vite Frontend     │──────▶│   FastAPI Backend            │
│   Hosted on Vercel          │  API  │   Hosted on Render / Railway │
│   localhost:5173 (dev)      │       │   localhost:8000 (dev)       │
└─────────────────────────────┘       └──────────────────────────────┘
```

---

## 1. Local Development

### Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.11+ |
| Node.js | 18+ |
| pnpm or npm | latest |
| Playwright Chromium | installed via venv |

### Start all services

```powershell
# 1. Backend (FastAPI)
Set-Location c:\Users\sifan\Synthetic_User_Lab
.\venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

# 2. Test target site (CampusConnect portal with 8 seeded defects)
.\venv\Scripts\python.exe -m http.server 5500 --directory data/test_site

# 3. Frontend dev server
Set-Location frontend
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://127.0.0.1:8000  
Test Site: http://127.0.0.1:5500

---

## 2. Deploy Frontend to Vercel

### Step 1 — Import repository

1. Push the project to GitHub / GitLab.
2. Go to [vercel.com](https://vercel.com) → **New Project** → import the repo.
3. Set **Root Directory** to `frontend`.
4. Framework preset: **Vite**.

### Step 2 — Set environment variable

In Vercel → Project → Settings → Environment Variables, add:

| Key | Value |
|-----|-------|
| `VITE_API_BASE_URL` | `https://your-backend-name.onrender.com` |

### Step 3 — Deploy

Click **Deploy**. Vercel uses `frontend/vercel.json` to configure SPA routing automatically.

> **Note:** `vercel.json` is already committed. All routes fall through to `index.html` so React Router / hash routing works correctly.

---

## 3. Deploy Backend to Render

### Step 1 — Create a new Web Service

1. Go to [render.com](https://render.com) → **New** → **Web Service**.
2. Connect the GitHub repo.
3. Set the **Root Directory** to `/` (repo root).

### Step 2 — Build & Start commands

| Field | Value |
|-------|-------|
| **Build Command** | `pip install -r requirements.txt && playwright install --with-deps chromium` |
| **Start Command** | `uvicorn backend.main:app --host 0.0.0.0 --port $PORT` |
| **Runtime** | Python 3 |
| **Plan** | Free (or Starter for persistent disk) |

> `render.yaml` is already committed — Render will detect it automatically if you use **Blueprint** deployment.

### Step 3 — Environment variables

Add these in Render's **Environment** tab:

| Key | Value |
|-----|-------|
| `GOOGLE_API_KEY` | Your Gemini API key |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` (your Vercel frontend URL) |

CORS is now **environment-variable–driven**: no code changes required when deploying to new domains.

### Step 4 — Health check

Render pings `GET /` to verify the service is healthy. The endpoint returns `{"project": "Synthetic User Lab", ...}`.

---

## 4. Deploy Backend to Railway (Alternative)

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# From repo root
railway init
railway up
```

Set the same environment variables (`GOOGLE_API_KEY`, `ALLOWED_ORIGINS`) in the Railway dashboard.

---

## 5. Post-Deployment Checklist

- [ ] Vercel deployment URL is live and loads the landing page.
- [ ] `VITE_API_BASE_URL` points to the Render backend URL.
- [ ] `ALLOWED_ORIGINS` on Render includes the exact Vercel URL (no trailing slash).
- [ ] Settings page shows backend as **Online** with a measured latency.
- [ ] Run one experiment through the Experiment Lab and confirm the result persists.
- [ ] Issue Detection page returns actual heuristic defects when scanning a live URL.

---

## 6. Environment Variables Reference

### Frontend (`frontend/.env.production`)

```
VITE_API_BASE_URL=https://your-backend-name.onrender.com
```

Copy `frontend/.env.example` to `frontend/.env.local` for local overrides.

### Backend

```
GOOGLE_API_KEY=...            # Gemini API key
ALLOWED_ORIGINS=https://...   # Comma-separated frontend origins
PORT=8000                     # Set automatically by Render/Railway
```

---

## 7. Project File Map

```
Synthetic_User_Lab/
├── backend/                   FastAPI application
│   ├── agents/                Synthetic user agents
│   ├── analyzer/              Heuristic issue detector
│   ├── browser/               Playwright browser controller
│   ├── constraints/           Human cognitive constraints
│   ├── evaluation/            Precision / recall / F1 metrics
│   ├── personas/              Persona generator
│   └── main.py                App entry point with CORS config
├── data/
│   ├── experiment_results.json  Persisted experiment runs
│   ├── ground_truth.json        8 seeded usability defects
│   └── test_site/               CampusConnect test portal (HTML)
├── experiments/               E1 / E2 / E3 runner + storage API
├── frontend/
│   ├── src/
│   │   ├── components/        Shared UI components
│   │   ├── context/           LabContext (global state)
│   │   ├── pages/             All 8 application pages
│   │   ├── services/api.ts    Centralised API service
│   │   └── types/             TypeScript interfaces
│   ├── .env.example           Environment variable template
│   ├── .env.production        Production env (update before deploy)
│   ├── vercel.json            Vercel SPA routing config
│   └── tailwind.config.js     Luxury editorial design system
├── render.yaml                Render blueprint
├── Procfile                   Heroku / Railway start command
└── DEPLOYMENT.md              This file
```

---

## 8. Limitations & Scientific Honesty

> All experiment benchmarks (precision, recall, F1) reflect **simulated synthetic agents** running heuristic evaluations — not real human usability studies. Results are indicative and cannot be directly compared to human-validated usability research.
