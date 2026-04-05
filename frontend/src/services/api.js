// src/services/api.js
// Uses BASE_URL defined in src/config.js (loaded first in index.html)

async function loginVoter(credential) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  return await res.json();
}

async function castVote(voterID, candidateID) {
  const res = await fetch(`${BASE_URL}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ voterID, candidateID }),
  });
  return await res.json();
}

async function getVoteChain() {
  const res = await fetch(`${BASE_URL}/votes`);
  return await res.json();
}

async function getResults() {
  const res = await fetch(`${BASE_URL}/results`);
  return await res.json();
}
