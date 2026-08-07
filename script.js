\
const STORAGE_KEYS = {
  dogs: "secondLeashDogs",
  fosters: "secondLeashFosters"
};

const sampleDogs = [
  {
    id: crypto.randomUUID(),
    name: "Sample Dog",
    breed: "Mixed Breed",
    weight: 45,
    urgency: "Urgent",
    location: "Searcy, Arkansas",
    cats: false,
    dogs: true,
    kids: true,
    fence: true,
    medical: false,
    bonded: false,
    notes: "Delete this sample and add a real dog when ready."
  }
];

const sampleFosters = [
  {
    id: crypto.randomUUID(),
    name: "Sample Foster",
    location: "White County",
    maxWeight: 60,
    status: "Available",
    cats: false,
    dogs: true,
    kids: true,
    fence: true,
    medical: true,
    bonded: false,
    transport: true,
    notes: "Example approved foster profile."
  }
];

let dogs = loadData(STORAGE_KEYS.dogs, sampleDogs);
let fosters = loadData(STORAGE_KEYS.fosters, sampleFosters);

function loadData(key, fallback) {
  const saved = localStorage.getItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved);
  } catch {
    return fallback;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.dogs, JSON.stringify(dogs));
  localStorage.setItem(STORAGE_KEYS.fosters, JSON.stringify(fosters));
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function badge(text, alert = false) {
  return `<span class="badge${alert ? " alert" : ""}">${escapeHtml(text)}</span>`;
}

function setActiveTab(tabName) {
  document.querySelectorAll(".tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === tabName);
  });
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => setActiveTab(button.dataset.tab));
});

document.getElementById("dogForm").addEventListener("submit", event => {
  event.preventDefault();

  dogs.unshift({
    id: crypto.randomUUID(),
    name: document.getElementById("dogName").value.trim(),
    breed: document.getElementById("dogBreed").value.trim(),
    weight: Number(document.getElementById("dogWeight").value),
    urgency: document.getElementById("dogUrgency").value,
    location: document.getElementById("dogLocation").value.trim(),
    cats: document.getElementById("dogCats").checked,
    dogs: document.getElementById("dogDogs").checked,
    kids: document.getElementById("dogKids").checked,
    fence: document.getElementById("dogFence").checked,
    medical: document.getElementById("dogMedical").checked,
    bonded: document.getElementById("dogBonded").checked,
    notes: document.getElementById("dogNotes").value.trim()
  });

  saveData();
  event.target.reset();
  document.getElementById("dogDogs").checked = true;
  document.getElementById("dogKids").checked = true;
  renderAll();
});

document.getElementById("fosterForm").addEventListener("submit", event => {
  event.preventDefault();

  fosters.unshift({
    id: crypto.randomUUID(),
    name: document.getElementById("fosterName").value.trim(),
    location: document.getElementById("fosterLocation").value.trim(),
    maxWeight: Number(document.getElementById("fosterMaxWeight").value),
    status: document.getElementById("fosterStatus").value,
    cats: document.getElementById("fosterCats").checked,
    dogs: document.getElementById("fosterDogs").checked,
    kids: document.getElementById("fosterKids").checked,
    fence: document.getElementById("fosterFence").checked,
    medical: document.getElementById("fosterMedical").checked,
    bonded: document.getElementById("fosterBonded").checked,
    transport: document.getElementById("fosterTransport").checked,
    notes: document.getElementById("fosterNotes").value.trim()
  });

  saveData();
  event.target.reset();
  renderAll();
});

document.getElementById("clearDogs").addEventListener("click", () => {
  if (confirm("Delete every dog stored in this browser?")) {
    dogs = [];
    saveData();
    renderAll();
  }
});

document.getElementById("clearFosters").addEventListener("click", () => {
  if (confirm("Delete every foster stored in this browser?")) {
    fosters = [];
    saveData();
    renderAll();
  }
});

document.getElementById("runMatch").addEventListener("click", runMatching);

function removeDog(id) {
  dogs = dogs.filter(dog => dog.id !== id);
  saveData();
  renderAll();
}

function removeFoster(id) {
  fosters = fosters.filter(foster => foster.id !== id);
  saveData();
  renderAll();
}

window.removeDog = removeDog;
window.removeFoster = removeFoster;

function renderDogs() {
  const container = document.getElementById("dogList");

  if (!dogs.length) {
    container.innerHTML = `<div class="empty">No dogs have been added yet.</div>`;
    return;
  }

  container.innerHTML = dogs.map(dog => `
    <article class="record-card">
      <h3>${escapeHtml(dog.name)}</h3>
      <p class="meta">${escapeHtml(dog.breed)} · ${dog.weight} lb · ${escapeHtml(dog.location || "Location not entered")}</p>
      <div class="badges">
        ${badge(dog.urgency, dog.urgency !== "Normal")}
        ${dog.cats ? badge("Cat-safe") : badge("Not cat-safe", true)}
        ${dog.dogs ? badge("Dog-safe") : badge("Not dog-safe", true)}
        ${dog.kids ? badge("Child-safe") : badge("No children", true)}
        ${dog.fence ? badge("Fence required") : ""}
        ${dog.medical ? badge("Medical needs") : ""}
        ${dog.bonded ? badge("Bonded pair") : ""}
      </div>
      ${dog.notes ? `<p>${escapeHtml(dog.notes)}</p>` : ""}
      <div class="card-actions">
        <button class="icon-button" onclick="removeDog('${dog.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderFosters() {
  const container = document.getElementById("fosterList");

  if (!fosters.length) {
    container.innerHTML = `<div class="empty">No foster homes have been added yet.</div>`;
    return;
  }

  container.innerHTML = fosters.map(foster => `
    <article class="record-card">
      <h3>${escapeHtml(foster.name)}</h3>
      <p class="meta">${escapeHtml(foster.location)} · Up to ${foster.maxWeight} lb · ${escapeHtml(foster.status)}</p>
      <div class="badges">
        ${badge(foster.status, foster.status === "Unavailable")}
        ${foster.cats ? badge("Cats in home") : badge("No cats")}
        ${foster.dogs ? badge("Dogs in home") : badge("No dogs")}
        ${foster.kids ? badge("Children in home") : badge("No children")}
        ${foster.fence ? badge("Fenced yard") : ""}
        ${foster.medical ? badge("Medical capable") : ""}
        ${foster.bonded ? badge("Accepts bonded pairs") : ""}
        ${foster.transport ? badge("Can transport") : ""}
      </div>
      ${foster.notes ? `<p>${escapeHtml(foster.notes)}</p>` : ""}
      <div class="card-actions">
        <button class="icon-button" onclick="removeFoster('${foster.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderDogSelect() {
  const select = document.getElementById("matchDogSelect");

  if (!dogs.length) {
    select.innerHTML = `<option value="">Add a dog first</option>`;
    return;
  }

  const current = select.value;
  select.innerHTML = dogs.map(dog =>
    `<option value="${dog.id}">${escapeHtml(dog.name)} — ${escapeHtml(dog.breed)}</option>`
  ).join("");

  if (dogs.some(dog => dog.id === current)) select.value = current;
}

function calculateMatch(dog, foster) {
  const reasons = [];
  const warnings = [];
  let score = 0;

  if (foster.status === "Unavailable") {
    return { score: 0, disqualified: true, reasons: [], warnings: ["Foster is unavailable."] };
  }

  score += foster.status === "Available" ? 20 : 10;
  reasons.push(foster.status === "Available" ? "Available now" : "May be available");

  if (foster.maxWeight >= dog.weight) {
    score += 20;
    reasons.push("Accepts this dog’s weight");
  } else {
    return { score: 0, disqualified: true, reasons, warnings: ["Dog exceeds foster’s maximum weight."] };
  }

  if (dog.cats === false && foster.cats === true) {
    return { score: 0, disqualified: true, reasons, warnings: ["Dog is not cat-safe and foster has cats."] };
  }
  score += 10;
  reasons.push("Compatible with cat situation");

  if (dog.dogs === false && foster.dogs === true) {
    return { score: 0, disqualified: true, reasons, warnings: ["Dog is not dog-safe and foster has dogs."] };
  }
  score += 10;
  reasons.push("Compatible with resident dogs");

  if (dog.kids === false && foster.kids === true) {
    return { score: 0, disqualified: true, reasons, warnings: ["Dog should not be placed with children."] };
  }
  score += 10;
  reasons.push("Compatible with household children");

  if (dog.fence) {
    if (!foster.fence) {
      return { score: 0, disqualified: true, reasons, warnings: ["Dog requires a fenced yard."] };
    }
    score += 15;
    reasons.push("Has required fenced yard");
  } else {
    score += 10;
    reasons.push("Fence is not required");
  }

  if (dog.medical) {
    if (!foster.medical) {
      warnings.push("Medical capability was not selected.");
    } else {
      score += 15;
      reasons.push("Can manage medical needs");
    }
  } else {
    score += 10;
    reasons.push("No special medical handling required");
  }

  if (dog.bonded) {
    if (!foster.bonded) {
      return { score: 0, disqualified: true, reasons, warnings: ["Foster cannot accept a bonded pair."] };
    }
    score += 10;
    reasons.push("Can accept bonded pair");
  } else {
    score += 5;
  }

  if (foster.transport) {
    score += 5;
    reasons.push("Can help with transportation");
  }

  return {
    score: Math.min(score, 100),
    disqualified: false,
    reasons,
    warnings
  };
}

function runMatching() {
  const dogId = document.getElementById("matchDogSelect").value;
  const dog = dogs.find(item => item.id === dogId);
  const results = document.getElementById("matchResults");

  if (!dog) {
    results.innerHTML = `<div class="empty">Add and select a dog first.</div>`;
    return;
  }

  if (!fosters.length) {
    results.innerHTML = `<div class="empty">Add at least one approved foster first.</div>`;
    return;
  }

  const ranked = fosters
    .map(foster => ({ foster, ...calculateMatch(dog, foster) }))
    .sort((a, b) => {
      if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
      return b.score - a.score;
    });

  results.innerHTML = `
    <h3>Results for ${escapeHtml(dog.name)}</h3>
    ${ranked.map(result => `
      <article class="match-card">
        <div>
          <div class="score">${result.disqualified ? "No" : result.score + "%"}</div>
          <strong>${result.disqualified ? "Not suitable" : result.score >= 85 ? "Excellent" : result.score >= 70 ? "Good" : "Possible"}</strong>
        </div>
        <div>
          <h3>${escapeHtml(result.foster.name)}</h3>
          <p class="meta">${escapeHtml(result.foster.location)} · ${escapeHtml(result.foster.status)}</p>
          ${result.reasons.length ? `
            <strong>Why it matches</strong>
            <ul class="reasons">${result.reasons.map(reason => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>
          ` : ""}
          ${result.warnings.length ? `
            <strong>Concerns</strong>
            <ul class="reasons">${result.warnings.map(warning => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>
          ` : ""}
        </div>
      </article>
    `).join("")}
  `;
}

function updateStats() {
  document.getElementById("dogCount").textContent = dogs.length;
  document.getElementById("fosterCount").textContent = fosters.length;
  document.getElementById("availableCount").textContent =
    fosters.filter(foster => foster.status === "Available").length;
}

function renderAll() {
  renderDogs();
  renderFosters();
  renderDogSelect();
  updateStats();
  document.getElementById("matchResults").innerHTML = "";
}

renderAll();
