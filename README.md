# Synthetic User Lab (SUL)

> **Autonomous AI Usability Research Laboratory**  
> Simulating authentic human digital behavior using LLM personas and biological cognitive constraints.

---

## 🔬 Overview

Synthetic User Lab is an advanced scientific research platform designed to evaluate web interfaces by orchestrating autonomous AI user agents. Rather than treating an LLM as an unconstrained rational calculator, Synthetic User Lab injects **biological human constraints** — bounded working memory stacks, patience budget countdowns, and restricted visual scanning fields.

### Key Capabilities

- **Autonomous Agent Exploration**: Google Gemini 2.5 Flash-Lite decision reasoning coupled with Playwright headless Chromium for live browser navigation.
- **Experimental Conditions Matrix**:
  - **E1 (Baseline)**: Pure rational LLM without human constraints.
  - **E2 (Persona)**: Demographic user archetypes (First-Time User, Elderly User, Impatient User, Non-Native Speaker).
  - **E3 (Biological Simulation)**: Personas + working memory decay + patience budgets + visual field limits.
- **Automated Usability Defect Detection**: Heuristic audits against WCAG 2.1 accessibility criteria, missing form labels, and interactive friction.
- **Ground-Truth Benchmark Suite**: Verified against seeded defects with precision, recall, and F1-score evaluation.
- **Cryptographic Security**: PBKDF2-HMAC-SHA256 password hashing and HMAC-SHA256 bearer tokens for sole-owner administration.
- **Public Open-Access & Reviewer Mode**: Guests and external AI reviewers evaluate benchmarks without credentials.

---

## 🏗️ Architecture

```
┌─────────────────────────────────┐       ┌──────────────────────────────────┐
│   React 18 / TypeScript / Vite  │──────▶│   FastAPI (Python 3.11+)         │
│   Tailwind CSS + Framer Motion  │  API  │   Playwright + Google Gemini     │
│   Three.js 3D Interactive Mascot│       │   PBKDF2/HMAC Security Layer     │
│   http://localhost:5173         │       │   http://127.0.0.1:8000          │
└─────────────────────────────────┘       └──────────────────────────────────┘
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- Playwright Chromium (`playwright install chromium`)
- Google Gemini API Key

### 2. Backend Setup

```bash
# Clone repository
git clone <your-repository-url>
cd Synthetic_User_Lab

# Create and activate virtual environment
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
playwright install chromium

# Configure environment
cp .env.example .env
# Edit .env with your GEMINI_API_KEY
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Running the Platform

```bash
# Terminal 1: Backend
uvicorn backend.main:app --host 127.0.0.1 --port 8000

# Terminal 2: Test Ground-Truth Site
python -m http.server 5500 --directory data/test_site

# Terminal 3: Frontend Dev Server
cd frontend && npm run dev
```

---

## 🔒 Security & Privacy

- **No Secrets in Repository**: `.env` files, API keys, and sensitive credentials are strictly excluded via `.gitignore`.
- **Owner-Only Administration**: Platform modification and admin telemetry require an HMAC-SHA256 bearer token.
- **Public Safe Mode**: Public visitors have read and experiment-execution privileges only; they cannot modify code or access secrets.

---

## 📄 License

Research Prototype — All rights reserved.
