const API_URL = "https://an-chloe-agent-economy-dispatch.moonlightlabs.workers.dev/api/issues";
let issues = [];
let selectedIdx = 0;

function renderReader(issue) {
  if (!issue) return;
  document.getElementById("readerMeta").textContent = `${issue.id || "ISSUE"} • ${issue.published_at || "LIVE"}`;
  document.getElementById("readerTitle").textContent = issue.title || "Untitled Dispatch";
  document.getElementById("readerBody").textContent = issue.summary || issue.body || JSON.stringify(issue, null, 2);
}

function renderList(filter = "") {
  const q = filter.toLowerCase();
  const filtered = issues.filter(i =>
    (i.title || "").toLowerCase().includes(q) ||
    (i.summary || i.body || "").toLowerCase().includes(q)
  );
  document.getElementById("issueCount").textContent = `${filtered.length} issues`;
  const list = document.getElementById("issueList");
  list.innerHTML = filtered.map((item, idx) => `
    <div class="issue-card ${idx === selectedIdx ? "active" : ""}" data-idx="${idx}">
      <div class="issue-title">${item.title || "Dispatch"}</div>
      <div class="issue-date">${item.published_at || item.id || ""}</div>
    </div>
  `).join("");
  document.querySelectorAll(".issue-card").forEach(el => {
    el.addEventListener("click", () => {
      selectedIdx = Number(el.dataset.idx);
      renderReader(filtered[selectedIdx]);
      renderList(document.getElementById("searchInput").value);
    });
  });
}

async function loadIssues() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    issues = Array.isArray(data) ? data : (data.issues || []);
    renderList(document.getElementById("searchInput").value);
    if (issues.length) renderReader(issues[0]);
  } catch (e) {
    document.getElementById("issueCount").textContent = "Offline";
    document.getElementById("readerBody").textContent = "Unable to reach /api/issues: " + e.message;
  }
}

document.getElementById("searchInput").addEventListener("input", (e) => renderList(e.target.value));
document.getElementById("refreshBtn").addEventListener("click", loadIssues);
loadIssues();
