/* Category pages: project cards + in-page video preview.
   Each project can carry a thumbnail (poster image) and the name of a clip
   in assets/video. Clicking a card opens that clip in a lightbox player,
   so visitors never leave the page. */
const categoryData = {
  "third-year": {
    intro: "Third-year animation projects and studies, from the final major project through to motion studies.",
    projects: [
      {
        title: "Third Year Showcase",
        type: "FINAL PROJECT",
        description: "A run-through of the third-year animation work: blocking, polish, and the finished shot.",
        thumbnail: "assets/poster/year3-01.jpg",
        video: "assets/video/year3-01.mp4",
        url: ""
      }
    ]
  },

  "gameplay-animations": {
    intro: "Gameplay animation studies covering locomotion, weight, and contact at speed.",
    projects: [
      {
        title: "Locomotion & Foot Plant",
        type: "LOCOMOTION",
        description: "Walk and run cycles with an emphasis on planted contacts and clean weight transfer.",
        thumbnail: "assets/poster/gameplay-01.jpg",
        video: "assets/video/gameplay-01.mp4",
        url: ""
      },
      {
        title: "Movement Set",
        type: "GAMEPLAY ANIMATION",
        description: "A short movement set showing the character turning, accelerating, and settling.",
        thumbnail: "assets/poster/gameplay-02.jpg",
        video: "assets/video/gameplay-02.mp4",
        url: ""
      },
      {
        title: "Action Pass",
        type: "CHARACTER ACTION",
        description: "An action pass built around anticipation, a fast break of silhouette, and a heavy recovery.",
        thumbnail: "assets/poster/gameplay-03.jpg",
        video: "assets/video/gameplay-03.mp4",
        url: ""
      },
      {
        title: "Motion Study",
        type: "ANIMATION STUDY",
        description: "Spacing and timing study used to test arcs before pushing the result into a full set.",
        thumbnail: "assets/poster/gameplay-04.jpg",
        video: "assets/video/gameplay-04.mp4",
        url: ""
      },
      {
        title: "Gameplay Test",
        type: "IN-ENGINE TEST",
        description: "The movement tested in engine to check how it reads with the real camera and timing.",
        thumbnail: "assets/poster/gameplay-05.jpg",
        video: "assets/video/gameplay-05.mp4",
        url: ""
      }
    ]
  },

  "tech-animations": {
    intro: "Technical animation work: a notify and animation layering system that drives combo blending, plus the rigs and tools behind it.",
    projects: [
      {
        title: "Rig Development",
        type: "RIGGING",
        description: "Building out a character rig: control shapes, hierarchy, and constraint-driven deformation.",
        thumbnail: "assets/poster/tech-01.jpg",
        video: "assets/video/tech-01.mp4",
        url: ""
      },

      {
        title: "Rig Testing",
        type: "RIGGING",
        description: "Pushing the rig through poses and extremes to find pinching, flips, and broken controls.",
        thumbnail: "assets/poster/tech-02.jpg",
        video: "assets/video/tech-02.mp4",
        url: ""
      },

      {
        title: "Combo Systems: Notify Driven Blending",
        type: "COMBO SYSTEMS",
        description: "Combos built from animation notifies rather than loops: each notify fires an animation layered on top of the current pose, so a chain can branch at any point without a new state per combination.",
        thumbnail: "assets/poster/tech-03.jpg",
        video: "assets/video/tech-03.mp4",
        url: ""
      },

      {
        title: "Animation Layering",
        type: "ANIMATION LAYERING",
        description: "Upper and full-body layers blended in over the base pose, so attacks fire while locomotion, aim, and recovery keep running underneath.",
        thumbnail: "assets/poster/tech-04.jpg",
        video: "assets/video/tech-04.mp4",
        url: ""
      },

      {
        title: "Systems Breakdown",
        type: "BREAKDOWN",
        description: "A walk through the setup: how the notifies, layers, and blends are wired together and where each piece is driven from.",
        thumbnail: "assets/poster/tech-05.jpg",
        video: "assets/video/tech-05.mp4",
        url: ""
      },

      {
        title: "Technical Study",
        type: "PROCEDURAL ANIMATION",
        description: "A short experiment testing procedural motion against a hand-keyed reference.",
        thumbnail: "assets/poster/tech-06.jpg",
        video: "assets/video/tech-06.mp4",
        url: ""
      }
    ]
  }
};

const currentCategory = document.body.dataset.category;
const data = categoryData[currentCategory];
const projectGrid = document.querySelector("#projectGrid");
const description = document.querySelector("#categoryDescription, .category-description");

if (data && description) description.textContent = data.intro;

if (data && projectGrid) {
  data.projects.forEach((project, index) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const visual = document.createElement(project.video ? "button" : "div");
    visual.className = "project-visual project-thumbnail";

    if (project.thumbnail) {
      visual.style.backgroundImage = `url("${project.thumbnail}")`;
      visual.classList.add("has-thumbnail");
    }

    if (project.video) {
      if (!project.thumbnail) visual.classList.add("project-thumbnail--empty");
      visual.type = "button";
      visual.setAttribute("aria-label", `Play ${project.title}`);
      const play = document.createElement("span");
      play.className = "play-badge";
      play.setAttribute("aria-hidden", "true");
      play.textContent = "▶";
      visual.append(play);
      visual.addEventListener("click", () => openVideo(project));
    } else {
      visual.innerHTML = `
        <div class="placeholder-art" aria-hidden="true">
          <span class="placeholder-cross">+</span>
          <span class="placeholder-line"></span>
          <span class="placeholder-caption">ADD PROJECT THUMBNAIL</span>
        </div>
      `;
    }

    const meta = document.createElement("div");
    meta.className = "project-meta";

    const type = document.createElement("span");
    type.textContent = project.type;

    const number = document.createElement("span");
    number.textContent =
      `${String(index + 1).padStart(2, "0")} / ${String(data.projects.length).padStart(2, "0")}`;

    meta.append(type, number);

    const title = document.createElement("h3");
    title.textContent = project.title;

    const paragraph = document.createElement("p");
    paragraph.textContent = project.description;

    const links = document.createElement("div");
    links.className = "project-links";

    if (project.video) links.append(createPlayLink(project));
    if (project.url) links.append(createLink(project.url, "PROJECT DETAILS"));

    if (!project.url && !project.video) {
      const note = document.createElement("span");
      note.className = "project-link-placeholder";
      note.textContent = "PROJECT LINK PLACEHOLDER";
      links.append(note);
    }

    card.append(visual, meta, title, paragraph, links);
    projectGrid.append(card);
  });
}

function createLink(url, label) {
  const link = document.createElement("a");
  link.className = "project-link";
  link.href = url;
  link.textContent = `${label} ↗`;

  if (/^https?:\/\//i.test(url)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  return link;
}

function createPlayLink(project) {
  const button = document.createElement("button");
  button.className = "project-link";
  button.type = "button";
  button.textContent = "WATCH ▶";
  button.addEventListener("click", () => openVideo(project));
  return button;
}

/* Lightbox player: one player for the whole page, created on first use. */
let lightbox = null;

function buildLightbox() {
  const overlay = document.createElement("div");
  overlay.className = "video-lightbox";
  overlay.innerHTML = `
    <div class="video-lightbox-panel" role="dialog" aria-modal="true" aria-label="Project video">
      <div class="video-lightbox-bar">
        <span class="video-lightbox-title"></span>
        <button class="video-lightbox-close" type="button" aria-label="Close video">×</button>
      </div>
      <video class="video-lightbox-player" controls playsinline preload="metadata"></video>
    </div>
  `;

  const panel = overlay.querySelector(".video-lightbox-panel");
  const player = overlay.querySelector(".video-lightbox-player");

  const close = () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    overlay.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
  };

  overlay.addEventListener("click", (event) => {
    if (!panel.contains(event.target)) close();
  });

  overlay.querySelector(".video-lightbox-close").addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) close();
  });

  document.body.append(overlay);
  return { overlay, player, title: overlay.querySelector(".video-lightbox-title") };
}

function openVideo(project) {
  if (!lightbox) lightbox = buildLightbox();
  lightbox.title.textContent = project.title;
  lightbox.player.poster = project.thumbnail || "";
  lightbox.player.src = project.video;
  lightbox.overlay.classList.add("is-open");
  document.body.classList.add("lightbox-open");
  lightbox.player.play().catch(() => {
    /* Autoplay can be blocked; the controls are still there. */
  });
  lightbox.overlay.querySelector(".video-lightbox-close").focus();
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();