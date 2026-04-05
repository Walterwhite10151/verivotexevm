// src/config.js
// ─────────────────────────────────────────────────────────────
// Single place to set the backend URL.
// On Vercel: frontend and backend are on the same domain, so
// we use a relative /api path — no hardcoded URL needed.
// Locally: point to localhost:3000.
// ─────────────────────────────────────────────────────────────

const BASE_URL = (function () {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return "http://localhost:3000";
  }
  // On Vercel, the backend routes are prefixed with /api
  return "/api";
})();
