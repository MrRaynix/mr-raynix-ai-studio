
const MAX_SECONDS = 1200;
let scenes = [];
let characters = [];
let referenceImage = "";

const $ = id => document.getElementById(id);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#039;"
  })[char]);
}

function totalDuration() {
  return scenes.reduce((sum, scene) => sum + scene.duration, 0);
}

function updateEpisode() {
  const total = totalDuration();
  $("episodeTime").textContent =
    `${total} / ${MAX_SECONDS} seconds (${(total / 60).toFixed(1)} minutes)`;
  $("episodeBar").style.width = `${Math.min(100, total / MAX_SECONDS * 100)}%`;
}

function renderScenes() {
  $("sceneList").innerHTML = scenes.map((scene, index) => `
    <div class="item">
      <strong>${index + 1}. ${escapeHTML(scene.name)}</strong>
      <p>${scene.duration}s · ${escapeHTML(scene.prompt)}</p>
      <button data-remove-scene="${index}">Remove</button>
    </div>
  `).join("");
  updateEpisode();
}

$("addScene").addEventListener("click", () => {
  const name = $("sceneName").value.trim();
  const duration = Number($("sceneDuration").value);
  const prompt = $("scenePrompt").value.trim();

  if (!name || !prompt || !Number.isInteger(duration) || duration < 1) {
    alert("Scene name, instructions aur valid duration enter karein.");
    return;
  }
  if (totalDuration() + duration > MAX_SECONDS) {
    alert("Episode 20 minutes se zyada nahi ho sakta.");
    return;
  }

  scenes.push({ name, duration, prompt });
  $("sceneName").value = "";
  $("scenePrompt").value = "";
  renderScenes();
});

$("sceneList").addEventListener("click", event => {
  const index = event.target.dataset.removeScene;
  if (index !== undefined) {
    scenes.splice(Number(index), 1);
    renderScenes();
  }
});

$("characterImage").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Please choose an image.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    referenceImage = reader.result;
    $("characterPreview").src = referenceImage;
    $("characterPreview").style.display = "block";
  };
  reader.readAsDataURL(file);
});

function renderCharacters() {
  $("characterList").innerHTML = characters.map((character, index) => `
    <div class="item">
      <strong>${escapeHTML(character.name)}</strong>
      <p>${escapeHTML(character.details)}</p>
      ${character.image ? `<img src="${character.image}" alt="Character" style="max-width:120px;border-radius:8px">` : ""}
      <br><button data-remove-character="${index}">Remove</button>
    </div>
  `).join("");
}

$("saveCharacter").addEventListener("click", () => {
  const name = $("characterName").value.trim();
  const details = $("characterDetails").value.trim();
  if (!name || !details) {
    alert("Character name aur design details enter karein.");
    return;
  }
  characters.push({ name, details, image: referenceImage });
  $("characterName").value = "";
  $("characterDetails").value = "";
  $("characterImage").value = "";
  $("characterPreview").style.display = "none";
  referenceImage = "";
  renderCharacters();
});

$("characterList").addEventListener("click", event => {
  const index = event.target.dataset.removeCharacter;
  if (index !== undefined) {
    characters.splice(Number(index), 1);
    renderCharacters();
  }
});

$("copyImage").addEventListener("click", async () => {
  const prompt = $("imagePrompt").value.trim();
  if (!prompt) return alert("Pehle image prompt likhein.");
  try {
    await navigator.clipboard.writeText(prompt);
    alert("Prompt copied.");
  } catch {
    alert("Clipboard unavailable. Prompt manually select karke copy karein.");
  }
});

$("clearImage").addEventListener("click", () => {
  $("imagePrompt").value = "";
});

$("exportEpisode").addEventListener("click", () => {
  const data = {
    project: "MR RAYNIX AI STUDIO",
    episode: $("episodeName").value.trim() || "Untitled Episode",
    maxDurationSeconds: MAX_SECONDS,
    totalDurationSeconds: totalDuration(),
    characters: characters.map(({name, details}) => ({name, details})),
    scenes
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "raynix-episode-plan.json";
  link.click();
  URL.revokeObjectURL(url);
});

updateEpisode();
