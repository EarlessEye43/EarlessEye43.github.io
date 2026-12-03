const viewport = document.querySelector("#graphViewport");
const canvas = document.querySelector("#graphCanvas");
const zoomLabel = document.querySelector("#zoomValue");
const tooltip = document.querySelector("#graphTooltip");

/* Blueprint graph: pan and zoom */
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

  document.querySelectorAll(".category-node[data-detail]").forEach((node) => {
    const showDetail = () => {
      if (tooltip) tooltip.textContent = node.dataset.detail;
    };

    const resetDetail = () => {
      if (tooltip) tooltip.textContent = "Select a node to explore the portfolio.";
    };

    node.addEventListener("mouseenter", showDetail);
    node.addEventListener("focus", showDetail);
    node.addEventListener("mouseleave", resetDetail);
    node.addEventListener("blur", resetDetail);
  });

  renderGraph();
}

/* Personal Projects: open and close connected sections */
function setPersonalExpanded(expanded) {
  const desktopToggle = document.querySelector("#personalToggle");
  const desktopChildren = document.querySelector("#personalChildren");
  const mobileToggle = document.querySelector("#mobilePersonalToggle");
  const mobileChildren = document.querySelector("#mobileChildren");

  if (desktopToggle && desktopChildren) {
    desktopToggle.setAttribute("aria-expanded", String(expanded));
    desktopChildren.classList.toggle("is-expanded", expanded);
    desktopChildren.setAttribute("aria-hidden", String(!expanded));

    desktopChildren.querySelectorAll("a").forEach((link) => {
      link.tabIndex = expanded ? 0 : -1;
    });

    const indicator = desktopToggle.querySelector(".expand-indicator");
    if (indicator) indicator.textContent = expanded ? "−" : "＋";
  }

  if (mobileToggle && mobileChildren) {
    mobileToggle.setAttribute("aria-expanded", String(expanded));
    mobileChildren.hidden = !expanded;

    const indicator = mobileToggle.querySelector("span");
    if (indicator) indicator.textContent = expanded ? "−" : "＋";
  }
}

const personalToggle = document.querySelector("#personalToggle");
const mobilePersonalToggle = document.querySelector("#mobilePersonalToggle");

personalToggle?.addEventListener("click", () => {
  const currentlyExpanded =
    personalToggle.getAttribute("aria-expanded") === "true";

  setPersonalExpanded(!currentlyExpanded);
});

mobilePersonalToggle?.addEventListener("click", () => {
  const currentlyExpanded =
    mobilePersonalToggle.getAttribute("aria-expanded") === "true";

  setPersonalExpanded(!currentlyExpanded);
});

/* Set the displayed copyright year */
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();