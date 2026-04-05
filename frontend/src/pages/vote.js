// src/pages/vote.js
// Uses BASE_URL from src/config.js and GOOGLE_CLIENT_ID from the
// data-client-id attribute on the google-button-container element
// (set in index.html via a Vercel env var or directly in HTML).

let currentVoterID = null;
let selectedCandidateID = null;

// Read Google Client ID from the data attribute on the container element.
// Set data-client-id in index.html to your actual Google Client ID.
function getGoogleClientId() {
  const el = document.getElementById("google-button-container");
  return el ? el.dataset.clientId : "";
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("google-button-container")) {
    renderGoogleButton();
  }
});

function renderGoogleButton() {
  if (typeof google === "undefined" || !google.accounts) {
    setTimeout(renderGoogleButton, 100);
    return;
  }

  const clientId = getGoogleClientId();
  if (!clientId) {
    showAlert("login-alert", "error", "Google Client ID is not configured. Contact the administrator.");
    return;
  }

  google.accounts.id.initialize({
    client_id: clientId,
    callback: handleGoogleLogin,
  });

  google.accounts.id.renderButton(document.getElementById("google-button-container"), {
    theme: "outline",
    size: "large",
    width: "100%",
  });
}

async function handleGoogleLogin(response) {
  const credential = response.credential;

  if (!credential) {
    showAlert("login-alert", "error", "Google authentication failed. No credential received.");
    return;
  }

  try {
    const loginRes = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });

    const loginData = await loginRes.json();

    if (loginRes.ok) {
      currentVoterID = loginData.voterID;
      sessionStorage.setItem("voterID", currentVoterID);
      hideAlert("login-alert");
      showVotingStep();
    } else {
      showAlert("login-alert", "error", loginData.message || "Verification failed.");
    }
  } catch (err) {
    console.error("Google Login Error:", err);
    showAlert("login-alert", "error", "Failed to reach server. Please try again.");
  }
}

function showVotingStep() {
  document.getElementById("vote-step-login").style.display = "none";
  document.getElementById("vote-step-cast").style.display = "block";

  const badge = document.getElementById("navbar-voter-badge");
  badge.textContent = `👤 ${currentVoterID}`;
  badge.classList.add("visible");
  document.getElementById("logout-btn").style.display = "block";

  selectedCandidateID = null;
  renderCandidateGrid(null, selectCandidate);
}

function selectCandidate(candidateId) {
  selectedCandidateID = candidateId;
  renderCandidateGrid(candidateId, selectCandidate);

  const btn = document.getElementById("cast-vote-btn");
  if (btn) btn.disabled = false;
  hideAlert("vote-alert");
}

async function handleCastVote() {
  if (!currentVoterID || !selectedCandidateID) {
    showAlert("vote-alert", "error", "Please select a candidate first.");
    return;
  }

  setLoading("cast-vote-btn", true, "Submit Vote Securely");

  try {
    const res = await fetch(`${BASE_URL}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voterID: currentVoterID, candidateID: selectedCandidateID }),
    });

    const data = await res.json();

    if (data.message === "You have already voted") {
      showAlert("vote-alert", "error", "You have already cast your vote. Each voter may only vote once.");
    } else if (data.vote) {
      showConfirmation(data.vote);
    } else {
      showAlert("vote-alert", "error", data.message || "Something went wrong.");
    }
  } catch (err) {
    showAlert("vote-alert", "error", "Cannot reach server. Please try again.");
  }

  setLoading("cast-vote-btn", false, "Submit Vote Securely");
}

function showConfirmation(vote) {
  document.getElementById("vote-step-cast").style.display = "none";
  document.getElementById("vote-step-done").style.display = "block";

  document.getElementById("confirm-voter").textContent = vote.voterID;
  document.getElementById("confirm-candidate").textContent = getCandidateName(vote.candidateID);
  document.getElementById("confirm-timestamp").textContent = formatTimestamp(vote.timestamp);
  document.getElementById("confirm-hash").textContent = vote.hash;
}

function backToLogin() {
  currentVoterID = null;
  selectedCandidateID = null;
  document.getElementById("vote-step-cast").style.display = "none";
  document.getElementById("vote-step-done").style.display = "none";
  document.getElementById("vote-step-login").style.display = "block";
  hideAlert("login-alert");
}

function resetVotePage() {
  const stored = sessionStorage.getItem("voterID");
  if (stored && !currentVoterID) currentVoterID = stored;

  const donePanelVisible = document.getElementById("vote-step-done").style.display === "block";
  if (donePanelVisible) return;

  if (currentVoterID) {
    showVotingStep();
  } else {
    document.getElementById("vote-step-login").style.display = "block";
    document.getElementById("vote-step-cast").style.display = "none";
    document.getElementById("vote-step-done").style.display = "none";
  }
}
