const express = require("express");
const cors = require("cors");
const generateHash = require("./hash");
const { OAuth2Client } = require("google-auth-library");

// ── Environment variables (set these in Vercel dashboard) ──────────────────
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const FRONTEND_URL = process.env.FRONTEND_URL || "*"; // e.g. https://verivotex.vercel.app

if (!GOOGLE_CLIENT_ID) {
  console.warn("WARNING: GOOGLE_CLIENT_ID env var is not set. Google login will fail.");
}

const client = new OAuth2Client(GOOGLE_CLIENT_ID);
const app = express();

// ── CORS ──────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: FRONTEND_URL === "*" ? "*" : FRONTEND_URL,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

// ── In-memory vote store ───────────────────────────────────────────────────
// NOTE: This resets on every cold start. For production, replace with a
// real database (e.g. Upstash Redis, PlanetScale, Supabase).
// Example Upstash Redis swap: https://docs.upstash.com/redis
let votes = [];

// ── Routes ─────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Verivotex backend running" });
});

// POST /api/login — verify Google credential
app.post("/api/login", async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ message: "Google credential token is required" });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const voterID = payload.email || payload.sub;

    res.json({ message: "Login successful", voterID });
  } catch (err) {
    console.error("Token verification failed:", err);
    res.status(401).json({ message: "Invalid Google token. Please try again." });
  }
});

// POST /api/vote — cast a vote
app.post("/api/vote", (req, res) => {
  const { voterID, candidateID } = req.body;

  if (!voterID || !candidateID) {
    return res.status(400).json({ message: "Invalid vote data" });
  }

  const alreadyVoted = votes.find((v) => v.voterID === voterID);
  if (alreadyVoted) {
    return res.json({ message: "You have already voted" });
  }

  const timestamp = new Date().toISOString();
  const previousHash = votes.length > 0 ? votes[votes.length - 1].hash : "0";
  const voteData = voterID + candidateID + timestamp + previousHash;
  const hash = generateHash(voteData);

  const vote = { voterID, candidateID, timestamp, previousHash, hash };
  votes.push(vote);

  res.json({ message: "Vote recorded successfully", vote });
});

// GET /api/votes — full chain (for audit page)
app.get("/api/votes", (req, res) => {
  res.json(votes);
});

// GET /api/results — tallied results
app.get("/api/results", (req, res) => {
  const results = {};
  votes.forEach((vote) => {
    results[vote.candidateID] = (results[vote.candidateID] || 0) + 1;
  });
  res.json(results);
});

// ── Export for Vercel (do NOT call app.listen in serverless) ───────────────
// Vercel's @vercel/node builder wraps this automatically.
// For local dev, you can still run: node server.js (the block below handles it)
if (process.env.NODE_ENV !== "production" && require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Dev server running on http://localhost:${PORT}`));
}

module.exports = app;
