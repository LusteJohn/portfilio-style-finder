import Chip from "./Chip.jsx";
import { PORTFOLIO_STYLES } from "./portfolioStyles.js";

const SAMPLE_SECTIONS = [
  ["overview", "Overview"],
  ["about", "About"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];

function SampleContent({ section }) {
  if (section === "about") {
    return (
      <>
        <b>A little about me</b>
        <small>Frontend developer in Lisbon</small>
        <p>I build thoughtful, accessible digital experiences and enjoy turning complex ideas into simple products.</p>
        <span className="pbtn">More about me</span>
      </>
    );
  }

  if (section === "projects") {
    return (
      <>
        <b>Selected projects</b>
        <small>Things I’ve designed and built</small>
        <ul>
          <li>Realtime dashboard for a logistics startup</li>
          <li>Open-source accessibility linter</li>
        </ul>
        <span className="pbtn">View projects</span>
      </>
    );
  }

  if (section === "skills") {
    return (
      <>
        <b>Skills & tools</b>
        <small>My everyday toolkit</small>
        <ul>
          <li>React · TypeScript · CSS</li>
          <li>Figma · Storybook · Node.js</li>
        </ul>
        <span className="pbtn">Explore my toolkit</span>
      </>
    );
  }

  if (section === "contact") {
    return (
      <>
        <b>Let’s work together</b>
        <small>Available for select projects</small>
        <p>Have an idea in mind? I’d love to hear about it.</p>
        <span className="pbtn">Get in touch</span>
      </>
    );
  }

  return (
    <>
      <b>Mara Lin</b>
      <small>Frontend developer in Lisbon</small>
      <ul>
        <li>Realtime dashboard for a logistics startup</li>
        <li>Open-source accessibility linter</li>
      </ul>
      <span className="pbtn">View projects</span>
    </>
  );
}

export default function DiscoverSection({ preview, onPreviewChange, sampleSection, onSampleSectionChange }) {
  return (
    <header className="hero" id="overview">
      <h1>Find the look for your developer portfolio</h1>
      <p className="lead">
        Answer four quick questions and get UI styles that fit how you work and what you want to show.
        Or browse the whole library.
      </p>
      <div className="chips" role="group" aria-label="Preview a style on a sample portfolio card">
        {PORTFOLIO_STYLES.map(({ id, label }) => (
          <Chip key={id} pressed={preview === id} onClick={() => onPreviewChange(id)}>
            {label}
          </Chip>
        ))}
      </div>
      <div className="sample-picker">
        <p className="sample-picker-label">Preview a portfolio section</p>
        <div className="chips" role="group" aria-label="Choose a sample portfolio section">
          {SAMPLE_SECTIONS.map(([id, label]) => (
            <Chip
              key={id}
              pressed={sampleSection === id}
              onClick={() => onSampleSectionChange(id)}
            >
              {label}
            </Chip>
          ))}
        </div>
      </div>
      <div className="stage" data-style={preview} id="sample-preview">
        <div className="pcard">
          <SampleContent section={sampleSection} />
        </div>
      </div>
    </header>
  );
}
