import { useEffect, useMemo, useState } from "react";
import {
  Check, Compass, GraduationCap, LayoutGrid, Layers, Library, Moon, Monitor, Palette,
  PanelsTopLeft, PenTool, Search, Server, Shapes, Sparkles, Sun, Terminal,
} from "lucide-react";
import { S, Q, EL } from "./data";
import PortfolioBuilder from "./components/PortfolioBuilder.jsx";

const OPTION_ICON = { fe: Monitor, be: Server, de: PenTool, st: GraduationCap };
const CAT_ICON = {
  All: Palette,
  "Surface & depth": Layers,
  "Minimal to maximal": Shapes,
  "Layout & type": LayoutGrid,
  "Retro & tech": Terminal,
};
const PREVIEWS = [
  ["minimal", "Minimal"],
  ["brutal", "Neo-brutalist"],
  ["glass", "Glass"],
  ["neu", "Neumorphic"],
  ["term", "Terminal"],
];
const CATS = ["All", ...new Set(S.map((s) => s.c))];

function score(s, ans) {
  const parts = [
    ["r", 3, (a) => s.r.includes(a)],
    ["v", 3, (a) => s.v.includes(a)],
    ["k", 2, (a) => s.k.includes(a)],
    ["e", 2, (a) => s.e === a],
  ];
  let got = 0, max = 0;
  for (const [key, weight, test] of parts) {
    if (!ans[key]) continue;
    max += weight;
    if (test(ans[key])) got += weight;
  }
  return max ? Math.round((got / max) * 100) : 0;
}

function Chip({ icon: Icon, pressed, onClick, children }) {
  return (
    <button className="chip" aria-pressed={pressed} onClick={onClick}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}

function StyleCard({ s, match, onCopy }) {
  return (
    <article className="card">
      <div className="sw">
        {s.p.map((hex) => (
          <button
            key={hex}
            style={{ background: hex }}
            title={hex}
            aria-label={`Copy ${hex}`}
            onClick={() => onCopy(hex)}
          />
        ))}
      </div>
      <h3>
        {s.n}
        {match != null && <span className="m">{match}% match</span>}
      </h3>
      <p>{s.d}</p>
      <dl>
        <dt>Best for</dt>
        <dd>{s.b}</dd>
        <dt>Try this</dt>
        <dd>{s.t}</dd>
      </dl>
      <p className="meta">{s.c}. {EL[s.e]}.</p>
    </article>
  );
}

export default function App() {
  const [preview, setPreview] = useState("minimal");
  const [ans, setAns] = useState({});
  const [cat, setCat] = useState("All");
  const [find, setFind] = useState("");
  const [toast, setToast] = useState("");
  const [isDark, setIsDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  const copy = async (hex) => {
    try { await navigator.clipboard.writeText(hex); setToast(`Copied ${hex}`); }
    catch { setToast(hex); }
    setTimeout(() => setToast(""), 1500);
  };

  const answered = Object.keys(ans).length;
  const top = useMemo(
    () =>
      S.map((s) => [s, score(s, ans)])
        .sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n))
        .slice(0, 3),
    [ans]
  );
  const library = useMemo(() => {
    const q = find.trim().toLowerCase();
    return S.filter(
      (s) => (cat === "All" || s.c === cat) && (!q || (s.n + s.d + s.b).toLowerCase().includes(q))
    );
  }, [cat, find]);

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-inner">
            <a className="brand" href="#overview" aria-label="Portfolio Style Finder home">
              <span className="brand-mark"><Sparkles size={22} aria-hidden="true" /></span>
              <span className="brand-copy">
                <strong>Style Finder</strong>
                <small>Portfolio inspiration</small>
              </span>
            </a>

            <p className="side-label">Explore</p>
            <nav className="side-nav" aria-label="Main navigation">
              <a className="side-link active" href="#overview">
                <Compass size={18} aria-hidden="true" />
                <span>Discover</span>
                <span className="side-arrow" aria-hidden="true">→</span>
              </a>
              <a className="side-link" href="#quiz">
                <Sparkles size={18} aria-hidden="true" />
                <span>Find your style</span>
              </a>
              <a className="side-link" href="#builder">
                <PanelsTopLeft size={18} aria-hidden="true" />
                <span>Portfolio builder</span>
              </a>
              <a className="side-link" href="#styles">
                <Library size={18} aria-hidden="true" />
                <span>Style library</span>
              </a>
            </nav>

            <div className="sidebar-bottom">
              <button
                className="theme-toggle"
                type="button"
                onClick={() => setIsDark(!isDark)}
                aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
              >
                {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
                <span>{isDark ? "Light mode" : "Dark mode"}</span>
              </button>
              <p className="sidebar-note">A better-looking portfolio starts with the right direction.</p>
            </div>
          </div>
        </aside>

        <main className="wrap content">
          <header className="hero" id="overview">
            <h1>Find the look for your developer portfolio</h1>
            <p className="lead">
              Answer four quick questions and get UI styles that fit how you work and what you want to
              show. Or browse the whole library.
            </p>
            <div className="chips" role="group" aria-label="Preview a style on a sample portfolio card">
              {PREVIEWS.map(([id, label]) => (
                <Chip key={id} pressed={preview === id} onClick={() => setPreview(id)}>{label}</Chip>
              ))}
            </div>
            <div className="stage" data-v={preview}>
              <div className="pcard">
                <b>Mara Lin</b>
                <small>Frontend developer in Lisbon</small>
                <ul>
                  <li>Realtime dashboard for a logistics startup</li>
                  <li>Open-source accessibility linter</li>
                </ul>
                <span className="pbtn">View projects</span>
              </div>
            </div>
          </header>

        <section id="quiz" aria-labelledby="qh">
          <h2 id="qh">Tell us about your portfolio</h2>
          <p className="sub">Pick one answer per question. Your matches update as you go.</p>
          {Q.map((q) => (
            <div className="q" key={q.k}>
              <h3>{q.t}</h3>
              <div className="chips" role="group" aria-label={q.t}>
                {q.o.map(([val, label]) => (
                  <Chip
                    key={val}
                    icon={q.k === "r" ? OPTION_ICON[val] : null}
                    pressed={ans[q.k] === val}
                    onClick={() => setAns({ ...ans, [q.k]: val })}
                  >
                    {label}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
          <div className="sticky">
            <div className="bar"><i style={{ width: `${answered * 25}%` }} /></div>
          </div>
          <div className="grid" aria-live="polite">
            {answered ? (
              top.map(([s, m]) => <StyleCard key={s.n} s={s} match={m} onCopy={copy} />)
            ) : (
              <div className="empty" style={{ gridColumn: "1/-1" }}>
                Answer a question to see your matches.
              </div>
            )}
          </div>
        </section>

        <PortfolioBuilder />

        <section id="styles" aria-labelledby="lh">
          <h2 id="lh">All styles</h2>
          <p className="sub">Click a color swatch to copy its hex code.</p>
          <div className="tools">
            <div className="chips" role="group" aria-label="Filter by category">
              {CATS.map((c) => (
                <Chip key={c} icon={CAT_ICON[c]} pressed={cat === c} onClick={() => setCat(c)}>{c}</Chip>
              ))}
            </div>
            <label style={{ position: "relative" }}>
              <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 12, top: 13, opacity: 0.6 }} />
              <input
                type="search"
                value={find}
                onChange={(e) => setFind(e.target.value)}
                placeholder="Search styles"
                aria-label="Search styles"
                style={{ paddingLeft: 34 }}
              />
            </label>
          </div>
          <div className="grid">
            {library.length ? (
              library.map((s) => <StyleCard key={s.n} s={s} onCopy={copy} />)
            ) : (
              <div className="empty" style={{ gridColumn: "1/-1" }}>
                No styles match that search. Try a different word or clear the filter.
              </div>
            )}
          </div>
        </section>

        <footer>
          Style names and trends reflect common usage across the design community. Always check text
          contrast against WCAG before you ship.
        </footer>
        </main>
      </div>
      <div id="toast" role="status" className={toast ? "on" : ""}>
        {toast && <Check size={16} aria-hidden="true" />}
        {toast}
      </div>
    </>
  );
}
