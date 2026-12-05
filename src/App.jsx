import { useEffect, useState } from "react";
import { Check, Compass, Library, Moon, PanelsTopLeft, Sparkles, Sun } from "lucide-react";
import DiscoverSection from "./components/DiscoverSection.jsx";
import PortfolioBuilder from "./components/PortfolioBuilder.jsx";
import StyleLibrarySection from "./components/StyleLibrarySection.jsx";
import StyleQuizSection from "./components/StyleQuizSection.jsx";

export default function App() {
  const [activeView, setActiveView] = useState("discover");
  const [preview, setPreview] = useState("minimal");
  const [sampleSection, setSampleSection] = useState("overview");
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

  const navigateTo = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-inner">
            <button className="brand" type="button" onClick={() => navigateTo("discover")} aria-label="Portfolio Style Finder home">
              <span className="brand-mark"><Sparkles size={22} aria-hidden="true" /></span>
              <span className="brand-copy">
                <strong>Style Finder</strong>
                <small>Portfolio inspiration</small>
              </span>
            </button>

            <p className="side-label">Explore</p>
            <nav className="side-nav" aria-label="Main navigation">
              <button
                className={`side-link${activeView === "discover" ? " active" : ""}`}
                type="button"
                aria-current={activeView === "discover" ? "page" : undefined}
                onClick={() => navigateTo("discover")}
              >
                <Compass size={18} aria-hidden="true" />
                <span>Discover</span>
                {activeView === "discover" && <span className="side-arrow" aria-hidden="true">→</span>}
              </button>
              <button
                className={`side-link${activeView === "quiz" ? " active" : ""}`}
                type="button"
                aria-current={activeView === "quiz" ? "page" : undefined}
                onClick={() => navigateTo("quiz")}
              >
                <Sparkles size={18} aria-hidden="true" />
                <span>Find your style</span>
              </button>
              <button
                className={`side-link${activeView === "builder" ? " active" : ""}`}
                type="button"
                aria-current={activeView === "builder" ? "page" : undefined}
                onClick={() => navigateTo("builder")}
              >
                <PanelsTopLeft size={18} aria-hidden="true" />
                <span>Portfolio builder</span>
              </button>
              <button
                className={`side-link${activeView === "styles" ? " active" : ""}`}
                type="button"
                aria-current={activeView === "styles" ? "page" : undefined}
                onClick={() => navigateTo("styles")}
              >
                <Library size={18} aria-hidden="true" />
                <span>Style library</span>
              </button>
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
          {activeView === "discover" && (
            <DiscoverSection
              preview={preview}
              onPreviewChange={setPreview}
              sampleSection={sampleSection}
              onSampleSectionChange={setSampleSection}
            />
          )}

          {activeView === "quiz" && (
            <StyleQuizSection answers={ans} onAnswer={setAns} onCopy={copy} />
          )}

          <PortfolioBuilder hidden={activeView !== "builder"} />

          {activeView === "styles" && (
            <>
              <StyleLibrarySection
                category={cat}
                onCategoryChange={setCat}
                search={find}
                onSearchChange={setFind}
                onCopy={copy}
              />
              <footer>
                Style names and trends reflect common usage across the design community. Always check text
                contrast against WCAG before you ship.
              </footer>
            </>
          )}
        </main>
      </div>
      <div id="toast" role="status" className={toast ? "on" : ""}>
        {toast && <Check size={16} aria-hidden="true" />}
        {toast}
      </div>
    </>
  );
}
