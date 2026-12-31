
const V1_LIMIT = 1200;
let v1Characters = [];
let v1Clips = [];
let v1ImageData = "";

const v1$ = id => document.getElementById(id);

function v1Escape(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#039;"
  })[c]);
}

function v1Total() {
  return v1Clips.reduce((sum, clip) => sum + clip.duration, 0);
}

function v1Update() {
  const total = v1Total();
  v1$("v1Total").textContent =
    `Total: ${total} seconds (${(total / 60).toFixed(1)} minutes)`;
  v1$("v1Bar").style.width =
    `${Math.min(100, total / V1_LIMIT * 100)}%`;
}

v1$("v1Image").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Choose an image file.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    v1ImageData = reader.result;
    v1$("v1Preview").src = v1ImageData;
    v1$("v1Preview").style.display = "block";
  };
  reader.readAsDataURL(file);
});

v1$("v1Save").addEventListener("click", () => {
  const name = v1$("v1Name").value.trim();
  if (!name) return alert("Enter character name.");
  v1Characters.push({ name, image: v1ImageData });
  v1$("v1Name").value = "";
  v1$("v1Image").value = "";
  v1$("v1Preview").style.display = "none";
  v1ImageData = "";
  v1RenderCharacters();
});

function v1RenderCharacters() {
  v1$("v1Characters").innerHTML = v1Characters.map((character, index) => `
    <div class="v1-item">
      <strong>${v1Escape(character.name)}</strong>
      ${character.image ? `<img src="${character.image}" alt="Character">` : ""}
      <button data-v1-character="${index}">Delete</button>
    </div>
  `).join("");
}

v1$("v1Characters").addEventListener("click", event => {
  const index = event.target.dataset.v1Character;
  if (index === undefined) return;
  v1Characters.splice(Number(index), 1);
  v1RenderCharacters();
});

v1$("v1AddClip").addEventListener("click", () => {
  const name = v1$("v1ClipName").value.trim();
  const duration = Number(v1$("v1ClipDuration").value);
  const description = v1$("v1ClipDescription").value.trim();

  if (!name || !description || !Number.isInteger(duration) || duration < 1) {
    return alert("Enter a title, description and valid duration.");
  }
  if (v1Total() + duration > V1_LIMIT) {
    return alert("The episode limit is 20 minutes.");
  }

  v1Clips.push({ name, duration, description });
  v1$("v1ClipName").value = "";
  v1$("v1ClipDescription").value = "";
  v1RenderClips();
});

function v1RenderClips() {
  v1$("v1Clips").innerHTML = v1Clips.map((clip, index) => `
    <div class="v1-item">
      <strong>${v1Escape(clip.name)}</strong>
      <p>${clip.duration} seconds</p>
      <p>${v1Escape(clip.description)}</p>
      <button data-v1-clip="${index}">Delete Clip</button>
    </div>
  `).join("");
  v1Update();
}

v1$("v1Clips").addEventListener("click", event => {
  const index = event.target.dataset.v1Clip;
  if (index === undefined) return;
  v1Clips.splice(Number(index), 1);
  v1RenderClips();
});

v1$("v1Export").addEventListener("click", () => {
  const project = {
    name: "MR RAYNIX AI STUDIO V1",
    characters: v1Characters.map(({name}) => ({name})),
    clips: v1Clips,
    totalSeconds: v1Total()
  };

  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mr-raynix-v1-project.json";
  a.click();
  URL.revokeObjectURL(url);
});

v1Update();
