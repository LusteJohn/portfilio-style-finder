import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BriefcaseBusiness,
  Check,
  Copy,
  Download,
  GripVertical,
  Mail,
  Menu,
  Monitor,
  PanelsTopLeft,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  UserRound,
  Wrench,
} from "lucide-react";
import { PORTFOLIO_STYLES } from "./portfolioStyles.js";

const NAVIGATION_TYPES = [
  { id: "horizontal", label: "Horizontal" },
  { id: "centered", label: "Centered" },
  { id: "pills", label: "Pill links" },
  { id: "sidebar", label: "Side menu" },
];

const SECTIONS = [
  { type: "navigation", label: "Navigation menu", icon: Menu },
  { type: "intro", label: "Hero introduction", icon: UserRound },
  { type: "about", label: "About me", icon: PanelsTopLeft },
  { type: "projects", label: "Featured projects", icon: BriefcaseBusiness },
  { type: "skills", label: "Skills & tools", icon: Wrench },
  { type: "contact", label: "Contact", icon: Mail },
];

const INITIAL_SECTIONS = [
  { id: "initial-navigation", type: "navigation" },
  { id: "initial-intro", type: "intro" },
  { id: "initial-projects", type: "projects" },
  { id: "initial-contact", type: "contact" },
];

const STORAGE_KEY = "portfolio-style-finder-builder";
const DRAFTS_KEY = "portfolio-style-finder-builder-drafts";
const DEVICES = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];
const PRESETS = [
  {
    id: "developer",
    label: "Minimal developer",
    style: "minimal",
    navigationType: "horizontal",
    sections: ["navigation", "intro", "about", "projects", "skills", "contact"],
  },
  {
    id: "showcase",
    label: "Project showcase",
    style: "bento",
    navigationType: "pills",
    sections: ["navigation", "intro", "projects", "skills", "contact"],
  },
  {
    id: "student",
    label: "Student starter",
    style: "flat",
    navigationType: "centered",
    sections: ["navigation", "intro", "about", "skills", "projects", "contact"],
  },
];
const BUILDER_STEPS = [
  { id: "design", label: "Design" },
  { id: "layout", label: "Layout" },
  { id: "content", label: "Content" },
  { id: "export", label: "Review & export" },
];

function createDefaultProject() {
  return {
    style: "minimal",
    navigationType: "horizontal",
    previewDevice: "desktop",
    sections: INITIAL_SECTIONS,
    content: {
      name: "Alex Morgan",
      role: "Frontend developer",
      tagline: "Crafting thoughtful digital experiences.",
      about: "I turn complex ideas into clear, accessible products. I enjoy collaborating with kind teams and learning new things.",
      email: "hello@alexmorgan.dev",
      projects: [
        { title: "Northstar", description: "Analytics dashboard" },
        { title: "Open Notes", description: "Collaborative writing app" },
      ],
      skills: ["React", "TypeScript", "CSS", "Figma"],
    },
  };
}

function normalizeProject(saved) {
  const defaults = createDefaultProject();
  if (!saved || typeof saved !== "object") return defaults;

  const validSections = Array.isArray(saved.sections)
    ? saved.sections.filter((section) =>
        section &&
        typeof section.id === "string" &&
        SECTIONS.some((definition) => definition.type === section.type)
      )
    : defaults.sections;
  const savedContent = saved.content && typeof saved.content === "object" ? saved.content : {};
  const savedProjects = Array.isArray(savedContent.projects)
    ? savedContent.projects
        .filter((project) => project && typeof project === "object")
        .map((project) => ({
          title: typeof project.title === "string" ? project.title : "",
          description: typeof project.description === "string" ? project.description : "",
        }))
    : defaults.content.projects;

  return {
    style: PORTFOLIO_STYLES.some((option) => option.id === saved.style) ? saved.style : defaults.style,
    navigationType: NAVIGATION_TYPES.some((option) => option.id === saved.navigationType)
      ? saved.navigationType
      : defaults.navigationType,
    previewDevice: DEVICES.some((option) => option.id === saved.previewDevice)
      ? saved.previewDevice
      : defaults.previewDevice,
    sections: validSections,
    content: {
      name: typeof savedContent.name === "string" ? savedContent.name : defaults.content.name,
      role: typeof savedContent.role === "string" ? savedContent.role : defaults.content.role,
      tagline: typeof savedContent.tagline === "string" ? savedContent.tagline : defaults.content.tagline,
      about: typeof savedContent.about === "string" ? savedContent.about : defaults.content.about,
      email: typeof savedContent.email === "string" ? savedContent.email : defaults.content.email,
      projects: savedProjects,
      skills: Array.isArray(savedContent.skills)
        ? savedContent.skills.filter((skill) => typeof skill === "string")
        : defaults.content.skills,
    },
  };
}

function loadBuilderData() {
  let project = createDefaultProject();
  let drafts = [];
  let status = "";

  try {
    const savedProject = window.localStorage.getItem(STORAGE_KEY);
    if (savedProject) project = normalizeProject(JSON.parse(savedProject));
  } catch (error) {
    status = `Could not restore the autosaved builder: ${error instanceof Error ? error.message : String(error)}`;
  }

  try {
    const savedDrafts = window.localStorage.getItem(DRAFTS_KEY);
    if (savedDrafts) {
      const parsedDrafts = JSON.parse(savedDrafts);
      if (!Array.isArray(parsedDrafts)) throw new Error("Saved drafts are not in the expected format.");
      drafts = parsedDrafts
        .filter((draft) => draft && typeof draft.id === "string" && typeof draft.name === "string")
        .map((draft) => ({ ...draft, project: normalizeProject(draft.project) }));
    }
  } catch (error) {
    status = `Could not restore saved drafts: ${error instanceof Error ? error.message : String(error)}`;
  }

  return { project, drafts, status };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const channels = hex.match(/[a-f\d]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function generatePortfolioHtml(project) {
  const theme = PORTFOLIO_STYLES.find((option) => option.id === project.style);
  const { content, sections } = project;
  const sectionId = (section, index) => `portfolio-${section.type}-${index + 1}`;
  const navLinks = sections
    .map((section, index) => ({ section, index }))
    .filter(({ section }) => section.type !== "navigation")
    .map(({ section, index }) => {
      const label = SECTIONS.find((item) => item.type === section.type)?.label ?? section.type;
      return `<a href="#${sectionId(section, index)}">${escapeHtml(label)}</a>`;
    })
    .join("");

  const markup = sections.map((section, index) => {
    const id = sectionId(section, index);
    if (section.type === "navigation") {
      return `<header class="site-nav ${escapeHtml(project.navigationType)}"><a class="brand" href="#top">${escapeHtml(content.name)}</a><nav aria-label="Portfolio">${navLinks}</nav></header>`;
    }
    if (section.type === "intro") {
      return `<section id="${id}" class="hero"><p>${escapeHtml(content.role)}</p><h1>${escapeHtml(content.name)}</h1><p>${escapeHtml(content.tagline)}</p></section>`;
    }
    if (section.type === "about") {
      return `<section id="${id}"><h2>About</h2><p>${escapeHtml(content.about)}</p></section>`;
    }
    if (section.type === "projects") {
      const projects = content.projects
        .map((item) => `<article class="project"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`)
        .join("");
      return `<section id="${id}"><h2>Projects</h2><div class="projects">${projects}</div></section>`;
    }
    if (section.type === "skills") {
      const skills = content.skills.map((skill) => `<li>${escapeHtml(skill)}</li>`).join("");
      return `<section id="${id}"><h2>Skills</h2><ul class="skills">${skills}</ul></section>`;
    }
    return `<section id="${id}"><h2>Contact</h2><p>Have a project in mind?</p><a class="contact" href="mailto:${escapeHtml(content.email)}">${escapeHtml(content.email)}</a></section>`;
  }).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(content.name)} — Portfolio</title>
  <style>
    :root{font-family:Inter,system-ui,sans-serif;color:${theme.colors.text};background:${theme.colors.background}}
    *{box-sizing:border-box}
    body{margin:0;padding:24px;background:${theme.colors.background};color:${theme.colors.text};line-height:1.6}
    main{max-width:980px;margin:0 auto}
    .site-nav{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:14px 0;border-bottom:1px solid ${theme.colors.accent}}
    .site-nav nav{display:flex;flex-wrap:wrap;gap:16px}
    .site-nav.centered{flex-direction:column;justify-content:center}
    .site-nav.centered nav{justify-content:center}
    .site-nav.pills nav a{padding:4px 10px;border:1px solid ${theme.colors.accent};border-radius:999px}
    .site-nav.sidebar{align-items:flex-start;flex-direction:column}
    .site-nav.sidebar nav{flex-direction:column;gap:8px}
    a{color:${theme.colors.accent};font-weight:600}
    section{padding:48px 0;border-bottom:1px solid ${theme.colors.accent}}
    h1{font-size:clamp(2.5rem,8vw,5rem);line-height:1.05}
    .projects{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
    .project{padding:18px;border:1px solid ${theme.colors.accent};border-radius:12px;background:${theme.colors.surface}}
    .skills{display:flex;flex-wrap:wrap;gap:12px;padding:0;list-style:none}
    .skills li,.contact{padding:8px 12px;border-radius:8px;background:${theme.colors.surface}}
    @media(max-width:600px){body{padding:16px}.site-nav{align-items:flex-start;flex-direction:column}}
  </style>
</head>
<body id="top"><main>${markup}</main></body>
</html>`;
}

function SectionContent({ type, navigationType, content, sections, onNavigate }) {
  if (type === "navigation") {
    const navItems = [
      { type: "intro", label: "Home" },
      { type: "projects", label: "Projects" },
      { type: "about", label: "About" },
      { type: "contact", label: "Contact" },
    ];
    return (
      <nav className={`builder-navigation-preview ${navigationType}`} aria-label="Sample portfolio navigation">
        <strong>{content.name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()}</strong>
        <div className="builder-navigation-links">
          {navItems.map((item) => {
            const target = sections.find((section) => section.type === item.type);
            return (
              <button
                key={item.type}
                type="button"
                disabled={!target}
                onClick={() => target && onNavigate(target.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  if (type === "intro") {
    const projectsSection = sections.find((section) => section.type === "projects");
    return (
      <>
        <p className="builder-overline">HELLO, I’M</p>
        <h3>{content.name}</h3>
        <p>{content.role} · {content.tagline}</p>
        <button
          className="builder-preview-button"
          type="button"
          disabled={!projectsSection}
          onClick={() => projectsSection && onNavigate(projectsSection.id)}
        >
          View my work
        </button>
      </>
    );
  }

  if (type === "about") {
    return (
      <>
        <h3>A little about me</h3>
        <p>{content.about}</p>
      </>
    );
  }

  if (type === "projects") {
    return (
      <>
        <h3>Featured projects</h3>
        <div className="builder-projects">
          {content.projects.map((project, index) => (
            <div key={`${project.title}-${index}`}>
              <strong>{project.title || "Untitled project"}</strong>
              <span>{project.description}</span>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (type === "skills") {
    return (
      <>
        <h3>Skills & tools</h3>
        <div className="builder-tags">
          {content.skills.map((skill, index) => <span key={`${skill}-${index}`}>{skill}</span>)}
        </div>
      </>
    );
  }

  return (
    <>
      <h3>Let’s work together</h3>
      <p>Have a project in mind? I’d love to hear from you at {content.email}.</p>
      <a className="builder-preview-button" href={`mailto:${content.email}`}>Get in touch</a>
    </>
  );
}

export default function PortfolioBuilder({ hidden = false }) {
  const [initialData] = useState(loadBuilderData);
  const [project, setProject] = useState(initialData.project);
  const [drafts, setDrafts] = useState(initialData.drafts);
  const [draftName, setDraftName] = useState("");
  const [draftSelection, setDraftSelection] = useState("");
  const [activeStep, setActiveStep] = useState("design");
  const [dropTarget, setDropTarget] = useState(null);
  const [dragAnnouncement, setDragAnnouncement] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [actionStatus, setActionStatus] = useState(initialData.status);
  const [storageStatus, setStorageStatus] = useState("");
  const [canUndo, setCanUndo] = useState(false);
  const nextId = useRef(0);
  const projectRef = useRef(project);
  const historyRef = useRef([]);
  const { style, navigationType, previewDevice, sections, content } = project;
  const selectedStyle = PORTFOLIO_STYLES.find((option) => option.id === style);
  const selectedNavigation = NAVIGATION_TYPES.find((option) => option.id === navigationType);
  const contrast = contrastRatio(selectedStyle.colors.text, selectedStyle.colors.surface);
  const contrastPasses = contrast >= 4.5;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setStorageStatus("Changes autosaved in this browser.");
    } catch (error) {
      setStorageStatus(`Autosave failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [project]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    } catch (error) {
      setStorageStatus(`Could not save named drafts: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [drafts]);

  const updateProject = (updater) => {
    const previous = projectRef.current;
    const next = typeof updater === "function" ? updater(previous) : { ...previous, ...updater };
    if (next === previous) return;

    historyRef.current = [...historyRef.current, previous].slice(-30);
    projectRef.current = next;
    setProject(next);
    setCanUndo(historyRef.current.length > 0);
    setActionStatus("");
  };

  const undo = () => {
    const previous = historyRef.current.pop();
    if (!previous) return;
    projectRef.current = previous;
    setProject(previous);
    setCanUndo(historyRef.current.length > 0);
    setActionStatus("Last change undone.");
  };

  const saveDraft = () => {
    const name = draftName.trim();
    if (!name) {
      setActionStatus("Enter a name before saving this draft.");
      return;
    }
    const existing = drafts.find((draft) => draft.name.toLowerCase() === name.toLowerCase());
    const savedDraft = { id: existing?.id ?? `draft-${Date.now()}-${nextId.current++}`, name, project };
    setDrafts((current) => [
      ...current.filter((draft) => draft.id !== savedDraft.id),
      savedDraft,
    ]);
    setDraftName(name);
    setActionStatus(`Saved “${name}”.`);
  };

  const loadDraft = (id) => {
    const draft = drafts.find((item) => item.id === id);
    if (!draft) return;
    updateProject(draft.project);
    setDraftName(draft.name);
    setActionStatus(`Loaded “${draft.name}”.`);
    setDraftSelection("");
  };

  const applyPreset = (preset) => {
    updateProject((current) => ({
      ...current,
      style: preset.style,
      navigationType: preset.navigationType,
      sections: preset.sections.map((type, index) => ({
        id: `preset-${preset.id}-${index}`,
        type,
      })),
    }));
    setActionStatus(`${preset.label} preset applied.`);
    goToStep("layout");
  };

  const resetProject = () => {
    if (!window.confirm("Reset the builder to its default portfolio? Saved named drafts will remain.")) return;
    updateProject(createDefaultProject());
    setDraftName("");
    setActionStatus("Builder reset to the default portfolio.");
  };

  const updateContent = (field, value) => {
    updateProject((current) => ({
      ...current,
      content: { ...current.content, [field]: value },
    }));
  };

  const updateProjectContent = (index, field, value) => {
    updateProject((current) => ({
      ...current,
      content: {
        ...current.content,
        projects: current.content.projects.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [field]: value } : item
        ),
      },
    }));
  };

  const addProject = () => {
    updateProject((current) => ({
      ...current,
      content: {
        ...current.content,
        projects: [...current.content.projects, { title: "New project", description: "Project description" }],
      },
    }));
  };

  const removeProject = (index) => {
    updateProject((current) => ({
      ...current,
      content: {
        ...current.content,
        projects: current.content.projects.filter((_, itemIndex) => itemIndex !== index),
      },
    }));
  };

  const updateSkills = (value) => {
    updateContent("skills", value.split(",").map((skill) => skill.trim()).filter(Boolean));
  };

  const navigatePreview = (sectionId) => {
    document.getElementById(`preview-section-${sectionId}`)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
  };

  const prompt = useMemo(() => {
    const hasNavigation = sections.some((section) => section.type === "navigation");
    const sectionList = sections.length
      ? sections.map((section, index) => {
          const label = SECTIONS.find((item) => item.type === section.type)?.label ?? section.type;
          const detail = section.type === "navigation" ? ` — ${selectedNavigation.label}` : "";
          return `${index + 1}. ${label}${detail}`;
        }).join("\n")
      : "None selected. Do not invent extra sections.";

    return [
      "Build a complete, responsive developer portfolio website based on this exact specification.",
      "",
      "DESIGN SPECIFICATION",
      `- Visual style: ${selectedStyle.label}.`,
      `- Style direction: ${selectedStyle.promptDirection}`,
      `- Navigation menu: ${hasNavigation ? selectedNavigation.label : "Not included"}.`,
      "- Include only the selected sections, in this exact order:",
      sectionList,
      "",
      "PORTFOLIO CONTENT",
      `- Name: ${content.name}`,
      `- Role: ${content.role}`,
      `- Intro: ${content.tagline}`,
      `- About: ${content.about}`,
      `- Contact: ${content.email}`,
      `- Skills: ${content.skills.join(", ")}`,
      `- Projects: ${content.projects.map((item) => `${item.title} — ${item.description}`).join("; ")}`,
      "",
      "STEP-BY-STEP BUILD PLAN",
      "1. Set up the page structure and define design tokens that match the selected visual style.",
      hasNavigation
        ? `2. Build the ${selectedNavigation.label.toLowerCase()} navigation as a distinct site navigation at the top of the page, not as a content card.`
        : "2. Do not add a navigation menu because none is selected.",
      "3. Build the selected sections in the exact order listed above. Do not add, remove, or reorder sections.",
      "4. Apply the chosen style consistently to typography, color, spacing, surfaces, borders, and interactive states.",
      "5. Make the layout responsive for mobile, tablet, and desktop without losing the selected structure.",
      "6. Ensure keyboard accessibility, visible focus states, semantic HTML, and readable color contrast.",
      "7. Review the finished page against this specification and correct any mismatch before considering it complete.",
    ].join("\n");
  }, [content, navigationType, sections, style]);

  useEffect(() => {
    setCopyStatus("");
  }, [prompt]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus("Prompt copied to clipboard.");
    } catch (error) {
      const detail = error instanceof Error ? ` ${error.message}` : "";
      setCopyStatus(`Could not copy the prompt.${detail} Select the text and copy it manually.`);
    }
  };

  const downloadPortfolio = () => {
    let url = "";
    let link;
    try {
      const file = new Blob([generatePortfolioHtml(project)], { type: "text/html;charset=utf-8" });
      url = URL.createObjectURL(file);
      link = document.createElement("a");
      link.href = url;
      link.download = `${content.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "portfolio"}.html`;
      document.body.appendChild(link);
      link.click();
      setActionStatus("Portfolio HTML downloaded.");
    } catch (error) {
      setActionStatus(`Could not download the portfolio: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (link?.isConnected) link.remove();
      if (url) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const addSection = (type, index = sections.length) => {
    const newSection = { id: `section-${Date.now()}-${nextId.current++}`, type };
    updateProject((current) => {
      const position = Math.max(0, Math.min(index, current.sections.length));
      return {
        ...current,
        sections: [
          ...current.sections.slice(0, position),
          newSection,
          ...current.sections.slice(position),
        ],
      };
    });
    setDragAnnouncement(`${SECTIONS.find((section) => section.type === type).label} added to the layout.`);
  };

  const moveSection = (from, to) => {
    updateProject((current) => {
      if (
        from < 0 ||
        from >= current.sections.length ||
        to < 0 ||
        to >= current.sections.length ||
        from === to
      ) {
        return current;
      }
      const reordered = [...current.sections];
      const [moved] = reordered.splice(from, 1);
      reordered.splice(to, 0, moved);
      return { ...current, sections: reordered };
    });
  };

  const startDrag = (event, item) => {
    event.dataTransfer.setData("application/x-portfolio-section", JSON.stringify(item));
    event.dataTransfer.effectAllowed = item.source === "section" ? "move" : "copy";
    setDragAnnouncement(`${item.source === "section" ? "Moving" : "Adding"} ${item.label}. Drop it where you want it.`);
  };

  const dropItem = (event, targetIndex) => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(null);

    let item;
    try {
      item = JSON.parse(event.dataTransfer.getData("application/x-portfolio-section"));
    } catch (error) {
      setDragAnnouncement(`Could not read the dropped section: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }

    if (!item || typeof item !== "object") {
      setDragAnnouncement("That item could not be added. Drag a section from the Sections list.");
      return;
    }

    if (item.source === "catalog" && SECTIONS.some((section) => section.type === item.type)) {
      addSection(item.type, targetIndex);
      return;
    }

    if (item.source === "section") {
      const from = sections.findIndex((section) => section.id === item.id);
      const to = from < targetIndex ? targetIndex - 1 : targetIndex;
      moveSection(from, Math.min(to, sections.length - 1));
      setDragAnnouncement(`${item.label ?? "Section"} moved.`);
    }
  };

  const goToStep = (step) => {
    setActiveStep(step);
    document.getElementById(`builder-step-${step}`)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section className="portfolio-builder" id="builder" aria-labelledby="builder-title" hidden={hidden}>
      <div className="builder-heading">
        <div>
          <p className="builder-kicker">MAKE IT YOURS</p>
          <h2 id="builder-title">Build your portfolio</h2>
          <p className="sub">Choose a style, arrange your sections, add your content, then export.</p>
        </div>
        <span className="builder-count">{sections.length} sections</span>
      </div>

      <div className="builder-draft-controls">
        <label>
          Draft name
          <input
            type="text"
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            placeholder="My portfolio"
            onKeyDown={(event) => {
              if (event.key === "Enter") saveDraft();
            }}
          />
        </label>
        <button type="button" className="builder-action-button" onClick={saveDraft}>
          <Save size={16} aria-hidden="true" /> Save draft
        </button>
        <label className="builder-load-draft">
          Load saved draft
          <select
            value={draftSelection}
            onChange={(event) => {
              const { value } = event.target;
              setDraftSelection(value);
              if (value) loadDraft(value);
            }}
          >
            <option value="">Choose a draft</option>
            {drafts.map((draft) => <option key={draft.id} value={draft.id}>{draft.name}</option>)}
          </select>
        </label>
        <button type="button" className="builder-action-button" onClick={undo} disabled={!canUndo}>
          <Undo2 size={16} aria-hidden="true" /> Undo
        </button>
        <button type="button" className="builder-action-button secondary" onClick={resetProject}>
          Reset
        </button>
      </div>
      <p className="builder-action-status" role="status">{actionStatus || storageStatus}</p>

      <nav className="builder-stepper" aria-label="Portfolio builder steps">
        {BUILDER_STEPS.map((step, index) => (
          <button
            className={activeStep === step.id ? "active" : ""}
            key={step.id}
            type="button"
            aria-current={activeStep === step.id ? "step" : undefined}
            onClick={() => goToStep(step.id)}
          >
            <span>{index + 1}</span>{step.label}
          </button>
        ))}
      </nav>

      <section className="builder-step-pane" id="builder-step-design" aria-labelledby="builder-design-title">
        <div className="builder-step-heading">
          <span>Step 1</span>
          <div>
            <h3 id="builder-design-title">Choose your starting design</h3>
            <p>Pick a starter layout, then refine the visual style and navigation.</p>
          </div>
        </div>
        <div className="builder-presets" role="group" aria-label="Start from a portfolio preset">
          <strong>Quick-start presets</strong>
          <div>
            {PRESETS.map((preset) => (
              <button
                className="builder-preset-button"
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="builder-style-picker" role="group" aria-label="Choose a visual style">
          {PORTFOLIO_STYLES.map((option) => (
            <button
              className={`builder-style-option${style === option.id ? " selected" : ""}`}
              key={option.id}
              type="button"
              aria-pressed={style === option.id}
              onClick={() => updateProject({ style: option.id })}
            >
              <span className={`style-swatch ${option.id}`} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
        <div className="builder-navigation-picker" role="group" aria-label="Choose a navigation menu type">
          <strong>Navigation menu type</strong>
          <div className="builder-navigation-options">
            {NAVIGATION_TYPES.map((option) => (
              <button
                className="builder-navigation-option"
                key={option.id}
                type="button"
                aria-pressed={navigationType === option.id}
                onClick={() => updateProject({ navigationType: option.id })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className={`builder-contrast ${contrastPasses ? "pass" : "warning"}`} role="status">
          <strong>{contrastPasses ? "Contrast estimate passes WCAG AA" : "Contrast may be too low"}</strong>
          <span>{contrast.toFixed(1)}:1 text-to-surface estimate. Check text on gradients and translucent surfaces manually.</span>
        </div>
        <button className="builder-next-step" type="button" onClick={() => goToStep("layout")}>
          Continue to layout <ArrowDown size={16} aria-hidden="true" />
        </button>
      </section>

      <section className="builder-step-pane" id="builder-step-layout" aria-labelledby="builder-layout-title">
        <div className="builder-step-heading">
          <span>Step 2</span>
          <div>
            <h3 id="builder-layout-title">Arrange your sections</h3>
            <p>Add sections, drag to reorder, or use the controls for keyboard and touch access.</p>
          </div>
        </div>
      <div className="builder-workspace">
        <aside className="builder-palette" aria-label="Portfolio section components">
          <h3>Sections</h3>
          <p>Drag a section into the preview, or select it to add.</p>
          <div className="builder-palette-list">
            {SECTIONS.map(({ type, label, icon: Icon }) => (
              <button
                className="builder-palette-item"
                key={type}
                type="button"
                draggable="true"
                onClick={() => addSection(type)}
                onDragStart={(event) => startDrag(event, { source: "catalog", type, label })}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
                <Plus size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </aside>

        <div className="builder-canvas">
          <div className="builder-canvas-heading">
            <strong>Live preview</strong>
            <div className="builder-device-picker" role="group" aria-label="Preview device size">
              {DEVICES.map(({ id, label, icon: Icon }) => (
                <button
                  className={previewDevice === id ? "active" : ""}
                  key={id}
                  type="button"
                  aria-label={`${label} preview`}
                  aria-pressed={previewDevice === id}
                  onClick={() => updateProject({ previewDevice: id })}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
          <div
            className={`builder-preview preview-${previewDevice}${dropTarget === "end" ? " drop-active" : ""}`}
            data-style={style}
            aria-label={`${selectedStyle.label} portfolio preview`}
            onDragOver={(event) => {
              event.preventDefault();
              setDropTarget("end");
            }}
            onDragLeave={() => setDropTarget(null)}
            onDrop={(event) => dropItem(event, sections.length)}
          >
            {sections.length === 0 && (
              <p className="builder-empty">Drop a section here to start building your page.</p>
            )}
            {sections.map((section, index) => {
              const definition = SECTIONS.find((item) => item.type === section.type);
              return (
                <article
                  className={`builder-section-card${section.type === "navigation" ? " navigation-section" : ""}${dropTarget === index ? " drop-active" : ""}`}
                  id={`preview-section-${section.id}`}
                  data-section-type={section.type}
                  key={section.id}
                  draggable="true"
                  onDragStart={(event) => startDrag(event, { source: "section", id: section.id, label: definition.label })}
                  onDragEnd={() => setDropTarget(null)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDropTarget(index);
                  }}
                  onDragLeave={() => setDropTarget(null)}
                  onDrop={(event) => dropItem(event, index)}
                >
                  {dropTarget === index && <div className="builder-drop-hint">Drop here</div>}
                  <div className="builder-section-toolbar">
                    <span><GripVertical size={15} aria-hidden="true" />{definition.label}</span>
                    <div className="builder-section-actions">
                      <button
                        type="button"
                        aria-label={`Move ${definition.label} up`}
                        disabled={index === 0}
                        onClick={() => moveSection(index, index - 1)}
                      >
                        <ArrowUp size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${definition.label} down`}
                        disabled={index === sections.length - 1}
                        onClick={() => moveSection(index, index + 1)}
                      >
                        <ArrowDown size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${definition.label}`}
                        onClick={() => updateProject((current) => ({
                          ...current,
                          sections: current.sections.filter((item) => item.id !== section.id),
                        }))}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="builder-section-content">
                    <SectionContent
                      type={section.type}
                      navigationType={navigationType}
                      content={content}
                      sections={sections}
                      onNavigate={navigatePreview}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
        <p className="builder-drag-status" role="status">{dragAnnouncement}</p>
        <button className="builder-next-step" type="button" onClick={() => goToStep("content")}>
          Continue to content <ArrowDown size={16} aria-hidden="true" />
        </button>
      </section>

      <section className="builder-step-pane" id="builder-step-content" aria-labelledby="builder-content-title">
        <div className="builder-step-heading">
          <span>Step 3</span>
          <div>
            <h3 id="builder-content-title">Edit your portfolio content</h3>
            <p>Changes appear immediately in the live preview and generated prompt.</p>
          </div>
        </div>
        <div className="builder-content-editor">
          <div className="builder-content-grid">
            <label>
              Name
              <input value={content.name} onChange={(event) => updateContent("name", event.target.value)} />
            </label>
            <label>
              Role
              <input value={content.role} onChange={(event) => updateContent("role", event.target.value)} />
            </label>
            <label className="builder-content-wide">
              Intro tagline
              <input value={content.tagline} onChange={(event) => updateContent("tagline", event.target.value)} />
            </label>
            <label className="builder-content-wide">
              About
              <textarea rows="3" value={content.about} onChange={(event) => updateContent("about", event.target.value)} />
            </label>
            <label>
              Contact email
              <input type="email" value={content.email} onChange={(event) => updateContent("email", event.target.value)} />
            </label>
            <label>
              Skills (comma separated)
              <input value={content.skills.join(", ")} onChange={(event) => updateSkills(event.target.value)} />
            </label>
          </div>
          <div className="builder-project-editor">
            <h4>Projects</h4>
            {content.projects.map((projectItem, index) => (
              <div className="builder-project-fields" key={`project-${index}`}>
                <label>
                  Project {index + 1}
                  <input
                    value={projectItem.title}
                    onChange={(event) => updateProjectContent(index, "title", event.target.value)}
                  />
                </label>
                <label>
                  Description
                  <input
                    value={projectItem.description}
                    onChange={(event) => updateProjectContent(index, "description", event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="builder-remove-project"
                  onClick={() => removeProject(index)}
                >
                  <Trash2 size={15} aria-hidden="true" /> Remove project
                </button>
              </div>
            ))}
            <button type="button" className="builder-action-button" onClick={addProject}>
              <Plus size={16} aria-hidden="true" /> Add project
            </button>
          </div>
        </div>
        <button className="builder-next-step" type="button" onClick={() => goToStep("export")}>
          Review and export <ArrowDown size={16} aria-hidden="true" />
        </button>
      </section>

      <section className="builder-step-pane" id="builder-step-export" aria-labelledby="builder-export-title">
        <div className="builder-step-heading">
          <span>Step 4</span>
          <div>
            <h3 id="builder-export-title">Review and export</h3>
            <p>Save a draft, copy the build instructions, or download a working HTML page.</p>
          </div>
        </div>
        <div className="builder-review">
          <strong>{selectedStyle.label} · {selectedNavigation.label}</strong>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>{SECTIONS.find((item) => item.type === section.type)?.label ?? section.type}</li>
            ))}
          </ol>
        </div>
      <div className="builder-prompt">
        <div className="builder-prompt-heading">
          <div>
            <h3 id="builder-prompt-title">Step-by-step build prompt</h3>
            <p>Generated from your style, navigation type, content, and section order.</p>
          </div>
          <div className="builder-export-actions">
            <button className="builder-action-button" type="button" onClick={downloadPortfolio}>
              <Download size={16} aria-hidden="true" /> Download HTML
            </button>
            <button className="builder-prompt-copy" type="button" onClick={copyPrompt}>
              {copyStatus === "Prompt copied to clipboard."
                ? <Check size={16} aria-hidden="true" />
                : <Copy size={16} aria-hidden="true" />}
              {copyStatus === "Prompt copied to clipboard." ? "Copied" : "Copy prompt"}
            </button>
          </div>
        </div>
        <label className="sr-only" htmlFor="builder-prompt-text">Generated portfolio build prompt</label>
        <textarea
          id="builder-prompt-text"
          value={prompt}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
        <p className="builder-prompt-status" role="status">{copyStatus || actionStatus}</p>
      </div>
      </section>
    </section>
  );
}
