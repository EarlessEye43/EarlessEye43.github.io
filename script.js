/* Site behaviour: Blueprint graph interaction + shared UI.
   Wrapped in an IIFE so nothing is declared at global scope — inline
   scripts on other pages use the same names (e.g. "personalToggle") and
   would otherwise throw "Identifier has already been declared", which
   silently kills this whole file. */
(() => {
  const viewport = document.querySelector("#graphViewport");
  const canvas = document.querySelector("#graphCanvas");
  const zoomLabel = document.querySelector("#zoomValue");
  const tooltip = document.querySelector("#graphTooltip");

  /* Blueprint graph: drag to pan, wheel / buttons / pinch to zoom.
     The canvas sits at the viewport origin and is moved with
     translate(panX, panY) scale(zoom), so the JS owns the whole transform. */
  if (viewport && canvas && zoomLabel) {
    const MIN_ZOOM = 0.15;
    const MAX_ZOOM = 2.5;
    const DRAG_THRESHOLD = 4;
    const mobileLayout = window.matchMedia("(max-width: 760px)");

    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let suppressClick = false;
    let userMoved = false;

    const pointers = new Map();
    let mode = "idle"; /* idle | pan | pinch */
    let panPointerId = null;
    let startX = 0;
    let startY = 0;
    let startPanX = 0;
    let startPanY = 0;
    let moved = false;
    let pinchState = null;

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    function isMobile() {
      return mobileLayout.matches;
    }

    /* Unscaled canvas size. */
    function metrics() {
      return {
        w: canvas.offsetWidth,
        h: canvas.offsetHeight
      };
    }

    function renderGraph() {
      canvas.style.setProperty("--pan-x", `${panX}px`);
      canvas.style.setProperty("--pan-y", `${panY}px`);
      canvas.style.setProperty("--zoom", String(zoom));
      zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    }

    /* Keep the graph reachable: it can never be dragged fully out of view.
       While the scaled canvas is bigger than the viewport, panX may travel
       between "content start flush left" (0) and "content end flush right"
       (vw - sw), so both ends of the graph stay reachable. */
    function clampPan() {
      const { w, h } = metrics();
      const vw = viewport.clientWidth;
      const vh = viewport.clientHeight;
      const sw = w * zoom;
      const sh = h * zoom;

      let nextX;
      let nextY;

      if (sw <= vw) {
        nextX = (vw - sw) / 2;
      } else {
        nextX = clamp(panX, vw - sw, 0);
      }

      if (sh <= vh) {
        nextY = (vh - sh) / 2;
      } else {
        nextY = clamp(panY, vh - sh, 0);
      }

      if (nextX === panX && nextY === panY) return false;

      panX = nextX;
      panY = nextY;
      return true;
    }

    function applyState() {
      renderGraph();
      if (clampPan()) renderGraph();
    }

    /* Zoom towards a focal point so the content under the pointer stays put. */
    function zoomTo(nextZoom, focalClientX, focalClientY) {
      nextZoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
      if (nextZoom === zoom) return;

      const vr = viewport.getBoundingClientRect();
      const fx = focalClientX - vr.left - viewport.clientLeft;
      const fy = focalClientY - vr.top - viewport.clientTop;
      const localX = (fx - panX) / zoom;
      const localY = (fy - panY) / zoom;

      zoom = nextZoom;
      panX = fx - localX * zoom;
      panY = fy - localY * zoom;
      applyState();
    }

    /* Initial framing.
       Desktop: 100% zoom, centred — exactly how the blueprint was laid out
       before, but now the canvas can be dragged around.
       Mobile: scaled to fit the height so the labels stay legible, then
       panned sideways through the graph. */
    function anchorGraph() {
      const { w, h } = metrics();
      const vw = viewport.clientWidth;
      const vh = viewport.clientHeight;

      if (isMobile()) {
        zoom = clamp(vh / h, MIN_ZOOM, 1);
        panX = 0;
        panY = 0;
      } else {
        zoom = 1;
        panX = (vw - w) / 2;
        panY = (vh - h) / 2;
      }

      applyState();
    }

    /* Fit the whole graph inside the viewport. */
    function fitGraph() {
      const { w, h } = metrics();
      const vw = viewport.clientWidth;
      const vh = viewport.clientHeight;

      userMoved = true;
      zoom = clamp(Math.min(vw / w, vh / h), MIN_ZOOM, MAX_ZOOM);
      panX = (vw - w * zoom) / 2;
      panY = (vh - h * zoom) / 2;
      applyState();
    }

    document.querySelector("#zoomIn")?.addEventListener("click", () => {
      const vr = viewport.getBoundingClientRect();
      zoomTo(zoom + 0.1, vr.left + vr.width / 2, vr.top + vr.height / 2);
    });

    document.querySelector("#zoomOut")?.addEventListener("click", () => {
      const vr = viewport.getBoundingClientRect();
      zoomTo(zoom - 0.1, vr.left + vr.width / 2, vr.top + vr.height / 2);
    });

    document.querySelector("#fitGraph")?.addEventListener("click", () => {
      fitGraph();
    });

    viewport.addEventListener("wheel", (event) => {
      event.preventDefault();
      if (event.deltaY === 0) return;
      zoomTo(zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1), event.clientX, event.clientY);
    }, { passive: false });

    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (pointers.size >= 2) return;

      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      suppressClick = false;

      if (pointers.size === 1) {
        mode = "pan";
        panPointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        startPanX = panX;
        startPanY = panY;
        moved = false;

        /* Capture straight away on empty canvas so a drag survives leaving the
           box. Links and buttons stay uncaptured so a plain click still reaches
           them; they are captured later, once the gesture is clearly a drag. */
        const target = event.target;
        if (target instanceof Element && !target.closest("a, button")) {
          try {
            viewport.setPointerCapture(event.pointerId);
          } catch (error) {
            /* Pointer capture is best effort only. */
          }
        }
      } else {
        mode = "pinch";
        pinchState = null;
      }
    });

    viewport.addEventListener("pointermove", (event) => {
      const point = pointers.get(event.pointerId);
      if (!point) return;

      point.x = event.clientX;
      point.y = event.clientY;

      if (mode === "pinch") {
        handlePinch();
        return;
      }

      if (mode !== "pan" || event.pointerId !== panPointerId) return;

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;

      if (!moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;

        moved = true;
        userMoved = true;
        viewport.classList.add("dragging");

        try {
          viewport.setPointerCapture(event.pointerId);
        } catch (error) {
          /* Pointer capture is best effort only. */
        }
      }

      panX = startPanX + dx;
      panY = startPanY + dy;
      applyState();
    });

    function handlePinch() {
      const points = [...pointers.values()];
      if (points.length < 2) return;

      const [a, b] = points;
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;

      if (!pinchState) {
        pinchState = { distance, midX, midY };
        return;
      }

      if (pinchState.distance > 0) {
        userMoved = true;

        const vr = viewport.getBoundingClientRect();
        const prevX = pinchState.midX - vr.left - viewport.clientLeft;
        const prevY = pinchState.midY - vr.top - viewport.clientTop;
        const localX = (prevX - panX) / zoom;
        const localY = (prevY - panY) / zoom;

        zoom = clamp(zoom * (distance / pinchState.distance), MIN_ZOOM, MAX_ZOOM);

        /* The content under the previous midpoint stays under it while the
           graph scales, then the whole canvas follows the midpoint's travel. */
        panX = prevX - localX * zoom + (midX - pinchState.midX);
        panY = prevY - localY * zoom + (midY - pinchState.midY);
        applyState();
      }

      pinchState = { distance, midX, midY };
    }

    function endPointer(event) {
      if (!pointers.has(event.pointerId)) return;

      pointers.delete(event.pointerId);

      if (mode === "pinch") {
        suppressClick = true;

        if (pointers.size < 2) {
          pinchState = null;
          viewport.classList.remove("dragging");

          if (pointers.size === 1) {
            const [id, point] = [...pointers.entries()][0];
            mode = "pan";
            panPointerId = id;
            startX = point.x;
            startY = point.y;
            startPanX = panX;
            startPanY = panY;
            moved = true;
          } else {
            mode = "idle";
          }
        }
        return;
      }

      if (event.pointerId !== panPointerId) return;

      if (moved) suppressClick = true;

      mode = "idle";
      panPointerId = null;
      moved = false;
      viewport.classList.remove("dragging");
    }

    viewport.addEventListener("pointerup", endPointer);
    viewport.addEventListener("pointercancel", endPointer);

    /* A drag must never activate the node link it started or ended on. */
    viewport.addEventListener("click", (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    /* Stop the browser from starting a native link drag mid-pan. */
    viewport.addEventListener("dragstart", (event) => {
      event.preventDefault();
    });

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

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (userMoved) {
          applyState();
        } else {
          anchorGraph();
        }
      }, 120);
    });

    anchorGraph();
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

      const label = desktopToggle.querySelector(".expand-label");
      if (label) label.textContent = expanded ? "CLICK TO COLLAPSE" : "CLICK TO EXPAND";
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
})();
