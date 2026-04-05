// src/app.js
// =============================================
// MAIN APP — Router, Navigation, Init
// =============================================

function navigate(page) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));

  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add("active");

  const tab = document.getElementById(`tab-${page}`);
  if (tab) tab.classList.add("active");

  switch (page) {
    case "home":    loadHomeStats(); break;
    case "vote":    resetVotePage(); break;
    case "results": loadResults();   break;
    case "audit":   loadAudit();     break;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadHomeStats() {
  try {
    const res = await fetch(`${BASE_URL}/votes`);
    const votes = await res.json();
    const el = document.getElementById("stat-total-votes");
    if (el) el.textContent = votes.length;
  } catch {
    // Silently fail — server might not be running yet
  }
}

function logout() {
  sessionStorage.removeItem("voterID");
  if (typeof backToLogin === "function") backToLogin();
  const badge = document.getElementById("navbar-voter-badge");
  if (badge) badge.classList.remove("visible");
  document.getElementById("logout-btn").style.display = "none";
  navigate("home");
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && document.activeElement?.id === "voter-id-input") {
    handleLogin();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  loadHomeStats();

  const stored = sessionStorage.getItem("voterID");
  if (stored) {
    const badge = document.getElementById("navbar-voter-badge");
    if (badge) {
      badge.textContent = `👤 ${stored}`;
      badge.classList.add("visible");
    }
    document.getElementById("logout-btn").style.display = "block";
  }

  console.log(
    "%c VoteChain Frontend Loaded ",
    "background:#00e5a0; color:#0a0c10; font-weight:bold; padding:4px 8px; border-radius:4px;"
  );
});
