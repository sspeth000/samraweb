const fileInput = document.querySelector("#asset-file");
const openButton = document.querySelector("#open-assets");
const dropzone = document.querySelector("#dropzone");
const status = document.querySelector("#status");
const welcomeToggle = document.querySelector("#show-welcome");

function report(message, kind = "") {
  status.textContent = message;
  status.className = "status" + (kind ? " " + kind : "");
}

function inspectArchive(file) {
  if (!file) return;
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".car")) {
    report("Choose an Apple asset catalog archive with a .car extension.", "error");
    return;
  }

  const size = file.size < 1024 * 1024
    ? (file.size / 1024).toFixed(1) + " KB"
    : (file.size / (1024 * 1024)).toFixed(2) + " MB";

  report(file.name + " selected · " + size + ". The browser archive parser is the next porting stage.", "success");
}

openButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => inspectArchive(fileInput.files[0]));

for (const eventName of ["dragenter", "dragover"]) {
  dropzone.addEventListener(eventName, event => {
    event.preventDefault();
    dropzone.classList.add("dragover");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropzone.addEventListener(eventName, event => {
    event.preventDefault();
    dropzone.classList.remove("dragover");
  });
}
dropzone.addEventListener("drop", event => inspectArchive(event.dataTransfer.files[0]));

welcomeToggle.checked = localStorage.getItem("samra.showWelcome") !== "false";
welcomeToggle.addEventListener("change", () => {
  localStorage.setItem("samra.showWelcome", String(welcomeToggle.checked));
});

fetch("./web/assets/manifest.json")
  .then(response => {
    if (!response.ok) throw new Error("Resource manifest unavailable");
    return response.json();
  })
  .then(manifest => {
    document.querySelector("#app-icon").src = manifest.resources.appIcon;
    document.querySelector("#catalog-icon").src = manifest.resources.assetCatalogIcon;
  })
  .catch(() => report("Some visual resources could not be loaded.", "error"));
