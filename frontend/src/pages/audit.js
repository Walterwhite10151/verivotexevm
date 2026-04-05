// src/pages/audit.js

async function loadAudit() {
  const container = document.getElementById("chain-container");

  container.innerHTML = `
    <div style="text-align:center; padding:40px; color:var(--text-muted); font-family:var(--font-mono); font-size:0.82rem;">
      <span class="spinner" style="margin-right:10px;"></span> Fetching chain…
    </div>
  `;

  try {
    const res = await fetch(`${BASE_URL}/votes`);
    const data = await res.json();
    renderChain(data);
  } catch (err) {
    container.innerHTML = `
      <div class="alert alert-error visible">
        <span>✕</span>
        <span>Cannot reach server. Please try again.</span>
      </div>
    `;
  }
}
