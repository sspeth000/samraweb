const fileInput = document.querySelector("#asset-file");
const openButton = document.querySelector("#open-assets");
const status = document.querySelector("#status");
const welcomeToggle = document.querySelector("#show-welcome");
const closeButton = document.querySelector("#close-window");

function report(message) {
  status.textContent = message;
}

function inspectArchive(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".car")) {
    report("Please choose a .car asset catalog file.");
    return;
  }

  const size = file.size < 1024 * 1024
    ? (file.size / 1024).toFixed(1) + " KB"
    : (file.size / (1024 * 1024)).toFixed(2) + " MB";
  report(file.name + " selected (" + size + "). Archive parsing is not connected yet.");
}

openButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => inspectArchive(fileInput.files[0]));

welcomeToggle.checked = localStorage.getItem("samra.showWelcome") !== "false";
welcomeToggle.addEventListener("change", () => {
  localStorage.setItem("samra.showWelcome", String(welcomeToggle.checked));
});

closeButton.addEventListener("click", () => {
  document.querySelector(".welcome-view").hidden = true;
  report("Welcome window closed.");
});

fetch("./web/assets/manifest.json")
  .then(response => {
    if (!response.ok) throw new Error("Resource manifest unavailable");
    return response.json();
  })
  .then(manifest => {
    document.querySelector("#app-icon").src = manifest.resources.appIcon;
  })
  .catch(() => report("Unable to load Samra's app icon."));
