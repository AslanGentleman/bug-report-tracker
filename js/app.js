const STORAGE_KEY = "bug-report-tracker-data";

const defaultBugs = [
  {
    id: "BUG-001",
    title: "Game freezes after opening Options from Main Menu",
    category: "UI",
    severity: "High",
    priority: "High",
    status: "Open",
    steps: "1. Launch the game\n2. Open Options\n3. Switch between Video and Audio tabs quickly",
    expected: "Options tabs should switch normally.",
    actual: "The game freezes and the player cannot return to the Main Menu.",
    createdAt: new Date().toISOString()
  }
];

let bugs = loadBugs();

const form = document.querySelector("#bug-form");
const bugList = document.querySelector("#bug-list");
const template = document.querySelector("#bug-template");
const statusFilter = document.querySelector("#status-filter");
const severityFilter = document.querySelector("#severity-filter");
const exportButton = document.querySelector("#export-json");
const clearButton = document.querySelector("#clear-all");
const summary = document.querySelector("#summary");

function loadBugs() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return defaultBugs;

  try {
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : defaultBugs;
  } catch (error) {
    console.error("Failed to parse saved bugs", error);
    return defaultBugs;
  }
}

function saveBugs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bugs, null, 2));
}

function nextBugId() {
  const nextNumber = bugs.length + 1;
  return `BUG-${String(nextNumber).padStart(3, "0")}`;
}

function bugMatchesFilters(bug) {
  const status = statusFilter.value;
  const severity = severityFilter.value;

  const statusMatch = status === "All" || bug.status === status;
  const severityMatch = severity === "All" || bug.severity === severity;

  return statusMatch && severityMatch;
}

function renderBugs() {
  bugList.innerHTML = "";

  const filteredBugs = bugs.filter(bugMatchesFilters);
  summary.textContent = `${filteredBugs.length} bug(s) displayed from ${bugs.length} registered bug(s).`;

  if (filteredBugs.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No bugs match the selected filters.";
    bugList.appendChild(empty);
    return;
  }

  filteredBugs.forEach((bug) => {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector(".bug-card");

    card.querySelector("h3").textContent = bug.title;
    card.querySelector(".bug-id").textContent = `${bug.id} • Created ${new Date(bug.createdAt).toLocaleDateString()}`;
    card.querySelector(".badge").textContent = bug.status;

    const meta = card.querySelector(".meta");
    meta.innerHTML = `
      <span>Category: ${bug.category}</span>
      <span>Severity: ${bug.severity}</span>
      <span>Priority: ${bug.priority}</span>
    `;

    card.querySelector(".details-content").textContent =
      `Steps to reproduce:\n${bug.steps}\n\nExpected result:\n${bug.expected}\n\nActual result:\n${bug.actual}`;

    const statusSelect = card.querySelector(".status-select");
    statusSelect.value = bug.status;
    statusSelect.addEventListener("change", () => updateStatus(bug.id, statusSelect.value));

    const deleteButton = card.querySelector(".delete-button");
    deleteButton.addEventListener("click", () => deleteBug(bug.id));

    bugList.appendChild(clone);
  });
}

function addBug(event) {
  event.preventDefault();

  const bug = {
    id: nextBugId(),
    title: document.querySelector("#title").value.trim(),
    category: document.querySelector("#category").value,
    severity: document.querySelector("#severity").value,
    priority: document.querySelector("#priority").value,
    status: "Open",
    steps: document.querySelector("#steps").value.trim(),
    expected: document.querySelector("#expected").value.trim(),
    actual: document.querySelector("#actual").value.trim(),
    createdAt: new Date().toISOString()
  };

  bugs.unshift(bug);
  saveBugs();
  form.reset();
  renderBugs();
}

function updateStatus(id, status) {
  bugs = bugs.map((bug) => bug.id === id ? { ...bug, status } : bug);
  saveBugs();
  renderBugs();
}

function deleteBug(id) {
  const confirmed = confirm(`Delete ${id}?`);
  if (!confirmed) return;

  bugs = bugs.filter((bug) => bug.id !== id);
  saveBugs();
  renderBugs();
}

function exportJson() {
  const blob = new Blob([JSON.stringify(bugs, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "bug-reports.json";
  link.click();
  URL.revokeObjectURL(url);
}

function clearAll() {
  const confirmed = confirm("This will delete all bugs from localStorage. Continue?");
  if (!confirmed) return;

  bugs = [];
  saveBugs();
  renderBugs();
}

form.addEventListener("submit", addBug);
statusFilter.addEventListener("change", renderBugs);
severityFilter.addEventListener("change", renderBugs);
exportButton.addEventListener("click", exportJson);
clearButton.addEventListener("click", clearAll);

renderBugs();
