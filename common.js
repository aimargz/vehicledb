// common.js: shared helpers (mobile nav + image placeholders)

// Mobile nav toggle
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }
  hydrateImages();
});

// Placeholder boxes: <div class="ph" data-src="images/..."></div>
// If the photo exists in /images it is shown, otherwise the striped placeholder
// (with the expected filename) stays visible so you know what to add.
function phBox(path, cls = "") {
  const name = path.split("/").pop();
  return `<div class="ph ${cls}" data-src="${path}" role="img" aria-label="Photo placeholder"><span class="ph-label">${name}</span></div>`;
}

function hydrateImages(root = document) {
  root.querySelectorAll(".ph[data-src]:not([data-done])").forEach((el) => {
    el.dataset.done = "1";
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${el.dataset.src}")`;
      el.classList.add("has-img");
    };
    img.src = el.dataset.src;
  });
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));