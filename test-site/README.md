# CampusConnect — Student Events Test Platform

A realistic, responsive collegiate event website designed for usability experimentation and synthetic agent evaluation.

---

## Pages Included

1. `index.html` — Landing page with hero banner, upcoming college events directory, and campus newsletter.
2. `event-details.html` — In-depth details for the **AI Innovation Summit 2026** with student registration form (Name, Email, Phone, College, Track).
3. `confirmation.html` — Digital pass confirmation with simulated ticket generation.
4. `css/style.css` — Modern collegiate CSS design system with responsive layouts.
5. `js/app.js` — Client-side registration validation, storage, and confirmation logic.
6. `vercel.json` — Static site configuration for one-click deployment to Vercel.

---

## Running Locally

To run the site locally on port `5500` (matching the Synthetic User Lab testing default):

### Using Python:
```bash
python -m http.server 5500 --directory test-site
```
Then open: [http://127.0.0.1:5500](http://127.0.0.1:5500)

### Using Node.js `serve` or `npx`:
```bash
npx serve test-site -p 5500
```

---

## Deploying to Vercel

This folder is completely self-contained as a static website:
1. In Vercel, import the repository and set **Root Directory** to `test-site`.
2. Framework preset: **Other** (Static).
3. Click **Deploy**.
