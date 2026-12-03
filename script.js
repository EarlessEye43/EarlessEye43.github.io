const viewport = document.querySelector("#graphViewport");
const canvas = document.querySelector("#graphCanvas");
const zoomLabel = document.querySelector("#zoomValue");
const tooltip = document.querySelector("#graphTooltip");

let zoom = 1;
let panX = 0;
let panY = 0;
let dragging = false;
let startX = 0;
let startY = 0;

function renderGraph() {
  canvas.style.transform =
    `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom})`;
  zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
}

function setZoom(value) {
  zoom = Math.max(0.65, Math.min(1.35, value));
  renderGraph();
}

document.querySelector("#zoomIn").addEventListener("click", () => {
  setZoom(zoom + 0.1);
});

document.querySelector("#zoomOut").addEventListener("click", () => {
  setZoom(zoom - 0.1);
});

document.querySelector("#fitGraph").addEventListener("click", () => {
  zoom = 1;
  panX = 0;
  panY = 0;
  renderGraph();
});

viewport.addEventListener("wheel", (event) => {
  event.preventDefault();
  setZoom(zoom + (event.deltaY < 0 ? 0.05 : -0.05));
}, { passive: false });

viewport.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".node, button")) return;

  dragging = true;
  startX = event.clientX - panX;
  startY = event.clientY - panY;
  viewport.classList.add("dragging");
  viewport.setPointerCapture(event.pointerId);
});

viewport.addEventListener("pointermove", (event) => {
  if (!dragging) return;

  panX = event.clientX - startX;
  panY = event.clientY - startY;
  renderGraph();
});

function stopDragging() {
  dragging = false;
  viewport.classList.remove("dragging");
}

viewport.addEventListener("pointerup", stopDragging);
viewport.addEventListener("pointercancel", stopDragging);

document.querySelectorAll(".node").forEach((node) => {
  node.addEventListener("click", () => {
    document.querySelectorAll(".node").forEach((item) => {
      item.classList.remove("selected");
    });

    node.classList.add("selected");
    tooltip.textContent = node.dataset.detail;
  });

  node.addEventListener("mouseenter", () => {
    tooltip.textContent = node.dataset.detail;
  });

  node.addEventListener("mouseleave", () => {
    const selected = document.querySelector(".node.selected");
    tooltip.textContent = selected
      ? selected.dataset.detail
      : "Select a node to inspect its role.";
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderGraph();