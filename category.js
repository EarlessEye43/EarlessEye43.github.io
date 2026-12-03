const categoryData = {
  "third-year": {
    projects: [
      {
        title: "Final Animation Project",
        type: "FEATURED PROJECT",
        description: "Placeholder: introduce the project, your role, and the animation challenges.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Animation Study",
        type: "ANIMATION STUDY",
        description: "Placeholder: describe the brief, process, and techniques explored.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Project Breakdown",
        type: "BREAKDOWN",
        description: "Placeholder: add a breakdown, reel, or production project description.",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  },

  "gameplay-animations": {
    projects: [
      {
        title: "Gameplay Movement",
        type: "GAMEPLAY ANIMATION",
        description: "Placeholder: describe the character movement or gameplay animation.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Action Animation",
        type: "CHARACTER ACTION",
        description: "Placeholder: describe the action, timing, and animation choices.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Locomotion Study",
        type: "LOCOMOTION",
        description: "Placeholder: explain the movement set, implementation, or test.",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  },

  "tech-animations": {
    projects: [
      {
        title: "Animation Tool",
        type: "ANIMATION TOOLS",
        description: "Placeholder: describe a tool, its purpose, and how it helps artists.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Rigging Project",
        type: "RIGGING",
        description: "Placeholder: describe the rig, controls, and technical challenges.",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Procedural System",
        type: "PROCEDURAL ANIMATION",
        description: "Placeholder: describe the system, workflow, or experiment.",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  }
};

const currentCategory = document.body.dataset.category;
const data = categoryData[currentCategory];
const projectGrid = document.querySelector("#projectGrid");

if (data && projectGrid) {
  data.projects.forEach((project, index) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const visual = document.createElement("div");
    visual.className = "project-visual project-thumbnail";

    if (project.thumbnail) {
      visual.style.backgroundImage = `url("${project.thumbnail}")`;
      visual.classList.add("has-thumbnail");
      visual.setAttribute("role", "img");
      visual.setAttribute("aria-label", `${project.title} thumbnail`);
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

    const description = document.createElement("p");
    description.textContent = project.description;

    const links = document.createElement("div");
    links.className = "project-links";

    if (project.url) links.append(createLink(project.url, "PROJECT DETAILS"));
    if (project.media) links.append(createLink(project.media, "WATCH / VIEW"));

    if (!project.url && !project.media) {
      const note = document.createElement("span");
      note.className = "project-link-placeholder";
      note.textContent = "PROJECT LINK PLACEHOLDER";
      links.append(note);
    }

    card.append(visual, meta, title, description, links);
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

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();