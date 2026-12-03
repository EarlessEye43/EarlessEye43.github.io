const viewport = document.querySelector("#graphViewport");
const canvas = document.querySelector("#graphCanvas");
const zoomLabel = document.querySelector("#zoomValue");
const tooltip = document.querySelector("#graphTooltip");

if (viewport && canvas && zoomLabel) {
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

  document.querySelector("#zoomIn")?.addEventListener("click", () => {
    setZoom(zoom + 0.1);
  });

  document.querySelector("#zoomOut")?.addEventListener("click", () => {
    setZoom(zoom - 0.1);
  });

  document.querySelector("#fitGraph")?.addEventListener("click", () => {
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
    if (event.target.closest("a, button")) return;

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

  if (tooltip) {
    document.querySelectorAll(".category-node").forEach((node) => {
      const showTooltip = () => {
        tooltip.textContent = node.dataset.detail;
      };

      const resetTooltip = () => {
        tooltip.textContent = "Select a section node to open its projects.";
      };

      node.addEventListener("mouseenter", showTooltip);
      node.addEventListener("focus", showTooltip);
      node.addEventListener("mouseleave", resetTooltip);
      node.addEventListener("blur", resetTooltip);
    });
  }

  renderGraph();
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();