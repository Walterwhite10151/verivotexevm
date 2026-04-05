# Verivotex — Verifiable Digital Voting

A blockchain-inspired digital voting system secured with SHA-256.

---

## Project structure

```
Verivotex/
├── vercel.json              ← Vercel routing config
├── .gitignore
├── Backend/
│   ├── server.js            ← Express app (exported as handler for Vercel)
│   ├── hash.js
│   └── package.json
└── frontend/
    ├── index.html
    ├── src/
    │   ├── config.js        ← BASE_URL (auto-detects local vs production)
    │   ├── services/api.js
    │   ├── pages/
    │   ├── components/
    │   ├── utils/
    │   └── styles/
    └── package.json
```

---

## One-time setup before deploying

### 1. Set your Google Client ID

In `frontend/index.html`, find the `google-button-container` div and replace:
```
data-client-id="YOUR_GOOGLE_CLIENT_ID_HERE"
```
with your actual Google OAuth Client ID from [console.cloud.google.com](https://console.cloud.google.com).

### 2. Set environment variables in Vercel

Go to your Vercel project → Settings → Environment Variables and add:

| Variable | Value |
|---|---|
| `GOOGLE_CLIENT_ID` | Your Google OAuth Client ID |
| `FRONTEND_URL` | Your deployed Vercel URL (e.g. `https://verivotex.vercel.app`) |

---

## Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# From repo root
vercel

# Follow prompts — Vercel will read vercel.json automatically
```

Or connect your GitHub repo in the Vercel dashboard for automatic deploys.

---

## Local development

```bash
# Backend
cd Backend
npm install
node server.js        # runs on http://localhost:3000

# Frontend (in a separate terminal)
cd frontend
npx serve . -p 5000   # open http://localhost:5000
```

`config.js` auto-detects `localhost` and points to `http://localhost:3000`.

---

## Important note on vote persistence

The backend currently stores votes in memory (`let votes = []`).  
**Votes are wiped on every Vercel cold start / re-deploy.**

For production, replace the in-memory array with a real database:

- **Upstash Redis** (easiest, free tier) — https://docs.upstash.com/redis
- **PlanetScale** (MySQL, free tier) — https://planetscale.com
- **Supabase** (Postgres, free tier) — https://supabase.com
