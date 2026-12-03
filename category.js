const categories = {
  "first-year": {
    number: "01",
    title: "First Year",
    eyebrow: "ANIMATION PORTFOLIO / FIRST YEAR",
    description: "A collection of early animation studies, foundational exercises, and experiments. Replace these placeholders with your own project details.",
    projects: [
      {
        title: "Animation Study 01",
        description: "A placeholder for a first-year animation exercise. Add a short description of the brief, approach, and what you learned.",
        type: "FOUNDATION STUDY",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Character Movement",
        description: "A placeholder for a character animation project. Describe the movement, performance, or techniques explored.",
        type: "CHARACTER ANIMATION",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Timing & Spacing",
        description: "A placeholder for an animation test or study. Add your own project summary and media link.",
        type: "ANIMATION EXERCISE",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  },

  "second-year": {
    number: "02",
    title: "Second Year",
    eyebrow: "ANIMATION PORTFOLIO / SECOND YEAR",
    description: "Projects exploring more developed technique, character performance, and storytelling. Replace the sample cards with your own work.",
    projects: [
      {
        title: "Performance Piece",
        description: "A placeholder for a character performance project. Explain the idea, your role, and the animation challenges.",
        type: "CHARACTER PERFORMANCE",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Action & Mechanics",
        description: "A placeholder for an action animation. Describe the movement, process, and tools used.",
        type: "BODY MECHANICS",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Short Animation",
        description: "A placeholder for a short-form animation project. Add a summary and link to the finished piece.",
        type: "SHORT FILM",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  },

  "third-year": {
    number: "03",
    title: "Third Year",
    eyebrow: "ANIMATION PORTFOLIO / THIRD YEAR",
    description: "A selection of more developed animation work and projects. Use these cards for films, reels, breakdowns, or coursework.",
    projects: [
      {
        title: "Final Animation Project",
        description: "A placeholder for a major project. Introduce the concept, your contribution, and the finished result.",
        type: "FEATURED PROJECT",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Animation Reel",
        description: "A placeholder for a reel or collection of selected shots. Add a video link when ready.",
        type: "REEL",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Production Project",
        description: "A placeholder for a collaborative or production-style project. Describe your role and process.",
        type: "COLLABORATION",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  },

  "personal-projects": {
    number: "✦",
    title: "Personal Projects",
    eyebrow: "ANIMATION PORTFOLIO / INDEPENDENT WORK",
    description: "Independent work, experiments, and animation made outside of coursework. Replace the placeholders with projects you would like to share.",
    projects: [
      {
        title: "Personal Animation",
        description: "A placeholder for animation made independently. Add a short introduction and a link to view the project.",
        type: "INDEPENDENT FILM",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Motion Experiment",
        description: "A placeholder for a test, visual experiment, or animation sketch. Explain what you were exploring.",
        type: "EXPERIMENT",
        thumbnail: "",
        url: "",
        media: ""
      },
      {
        title: "Ongoing Project",
        description: "A placeholder for an in-progress project. Share its current status or replace this card with finished work.",
        type: "WORK IN PROGRESS",
        thumbnail: "",
        url: "",
        media: ""
      }
    ]
  }
};

const categoryKey = document.body.dataset.category;
const category = categories[categoryKey];

if (category) {
  document.title = `${category.title} — Connor McIntyre-Granger`;

  document.querySelector("#categoryEyebrow").textContent = category.eyebrow;
  document.querySelector("#categoryNumber").textContent = category.number;
  document.querySelector("#categoryTitle").textContent = category.title;
  document.querySelector("#categoryDescription").textContent = category.description;

  const grid = document.querySelector("#projectGrid");

  category.projects.forEach((project, index) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const visual = document.createElement("div");
    visual.className = "project-visual project-thumbnail";

    if (project.thumbnail) {
      visual.style.backgroundImage =
        `url("${project.thumbnail.replaceAll('"', "%22")}")`;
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

    const count = document.createElement("span");
    count.textContent =
      `${String(index + 1).padStart(2, "0")} / ${String(category.projects.length).padStart(2, "0")}`;

    meta.append(type, count);

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.description;

    const links = document.createElement("div");
    links.className = "project-links";

    if (project.url) {
      links.append(createProjectLink(project.url, "PROJECT DETAILS"));
    }

    if (project.media) {
      links.append(createProjectLink(project.media, "WATCH / VIEW"));
    }

    if (!project.url && !project.media) {
      const placeholder = document.createElement("span");
      placeholder.className = "project-link-placeholder";
      placeholder.textContent = "ADD PROJECT OR MEDIA LINK";
      links.append(placeholder);
    }

    card.append(visual, meta, title, description, links);
    grid.append(card);
  });
}

function createProjectLink(url, label) {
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