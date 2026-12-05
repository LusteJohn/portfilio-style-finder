import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BriefcaseBusiness,
  GripVertical,
  Mail,
  PanelsTopLeft,
  Plus,
  Trash2,
  UserRound,
  Wrench,
} from "lucide-react";

const STYLES = [
  { id: "minimal", label: "Minimal" },
  { id: "swiss", label: "Swiss editorial" },
  { id: "brutal", label: "Neo-brutalist" },
  { id: "maximal", label: "Maximalist" },
  { id: "flat", label: "Flat design" },
  { id: "glass", label: "Glass" },
  { id: "neu", label: "Neumorphic" },
  { id: "clay", label: "Claymorphism" },
  { id: "aurora", label: "Aurora glow" },
  { id: "liquid", label: "Liquid glass" },
  { id: "bento", label: "Bento grid" },
  { id: "term", label: "Terminal" },
  { id: "kinetic", label: "Kinetic type" },
  { id: "y2k", label: "Y2K retro" },
];

const SECTIONS = [
  { type: "intro", label: "Hero introduction", icon: UserRound },
  { type: "about", label: "About me", icon: PanelsTopLeft },
  { type: "projects", label: "Featured projects", icon: BriefcaseBusiness },
  { type: "skills", label: "Skills & tools", icon: Wrench },
  { type: "contact", label: "Contact", icon: Mail },
];

const INITIAL_SECTIONS = [
  { id: "initial-intro", type: "intro" },
  { id: "initial-projects", type: "projects" },
  { id: "initial-contact", type: "contact" },
];

function SectionContent({ type }) {
  if (type === "intro") {
    return (
      <>
        <p className="builder-overline">HELLO, I’M</p>
        <h3>Alex Morgan</h3>
        <p>Frontend developer crafting thoughtful digital experiences.</p>
        <span className="builder-preview-button">View my work</span>
      </>
    );
  }

  if (type === "about") {
    return (
      <>
        <h3>A little about me</h3>
        <p>I turn complex ideas into clear, accessible products. I enjoy collaborating with kind teams and learning new things.</p>
      </>
    );
  }

  if (type === "projects") {
    return (
      <>
        <h3>Featured projects</h3>
        <div className="builder-projects">
          <div><strong>Northstar</strong><span>Analytics dashboard</span></div>
          <div><strong>Open Notes</strong><span>Collaborative writing app</span></div>
        </div>
      </>
    );
  }

  if (type === "skills") {
    return (
      <>
        <h3>Skills & tools</h3>
        <div className="builder-tags">
          <span>React</span><span>TypeScript</span><span>CSS</span><span>Figma</span>
        </div>
      </>
    );
  }

  return (
    <>
      <h3>Let’s work together</h3>
      <p>Have a project in mind? I’d love to hear about it.</p>
      <span className="builder-preview-button">Get in touch</span>
    </>
  );
}

export default function PortfolioBuilder() {
  const [style, setStyle] = useState("minimal");
  const [sections, setSections] = useState(INITIAL_SECTIONS);
  const [dropTarget, setDropTarget] = useState(null);
  const nextId = useRef(0);

  const addSection = (type, index = sections.length) => {
    const newSection = { id: `section-${nextId.current++}`, type };
    setSections((current) => {
      const position = Math.max(0, Math.min(index, current.length));
      return [...current.slice(0, position), newSection, ...current.slice(position)];
    });
  };

  const moveSection = (from, to) => {
    setSections((current) => {
      if (from < 0 || from >= current.length || to < 0 || to >= current.length || from === to) {
        return current;
      }
      const reordered = [...current];
      const [moved] = reordered.splice(from, 1);
      reordered.splice(to, 0, moved);
      return reordered;
    });
  };

  const startDrag = (event, item) => {
    event.dataTransfer.setData("application/x-portfolio-section", JSON.stringify(item));
    event.dataTransfer.effectAllowed = item.source === "section" ? "move" : "copy";
  };

  const dropItem = (event, targetIndex) => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(null);

    let item;
    try {
      item = JSON.parse(event.dataTransfer.getData("application/x-portfolio-section"));
    } catch {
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
    }
  };

  return (
    <section className="portfolio-builder" id="builder" aria-labelledby="builder-title">
      <div className="builder-heading">
        <div>
          <p className="builder-kicker">MAKE IT YOURS</p>
          <h2 id="builder-title">Build your portfolio layout</h2>
          <p className="sub">Choose a visual style, then add and arrange the sections you need.</p>
        </div>
        <span className="builder-count">{sections.length} sections</span>
      </div>

      <div className="builder-style-picker" role="group" aria-label="Choose a visual style">
        {STYLES.map((option) => (
          <button
            className={`builder-style-option${style === option.id ? " selected" : ""}`}
            key={option.id}
            type="button"
            aria-pressed={style === option.id}
            onClick={() => setStyle(option.id)}
          >
            <span className={`style-swatch ${option.id}`} aria-hidden="true" />
            {option.label}
          </button>
        ))}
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
                onDragStart={(event) => startDrag(event, { source: "catalog", type })}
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
            <span>Drag sections to rearrange them</span>
          </div>
          <div
            className={`builder-preview${dropTarget === "end" ? " drop-active" : ""}`}
            data-style={style}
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
                  className={`builder-section-card${dropTarget === index ? " drop-active" : ""}`}
                  key={section.id}
                  draggable="true"
                  onDragStart={(event) => startDrag(event, { source: "section", id: section.id })}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDropTarget(index);
                  }}
                  onDragLeave={() => setDropTarget(null)}
                  onDrop={(event) => dropItem(event, index)}
                >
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
                        onClick={() => setSections((current) => current.filter((item) => item.id !== section.id))}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="builder-section-content">
                    <SectionContent type={section.type} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
