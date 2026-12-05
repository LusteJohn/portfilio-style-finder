import { useMemo } from "react";
import { LayoutGrid, Layers, Palette, Search, Shapes, Terminal } from "lucide-react";
import { S } from "../data";
import Chip from "./Chip.jsx";
import StyleCard from "./StyleCard.jsx";

const CAT_ICON = {
  All: Palette,
  "Surface & depth": Layers,
  "Minimal to maximal": Shapes,
  "Layout & type": LayoutGrid,
  "Retro & tech": Terminal,
};
const CATEGORIES = ["All", ...new Set(S.map((style) => style.c))];

export default function StyleLibrarySection({
  category,
  onCategoryChange,
  search,
  onSearchChange,
  onCopy,
}) {
  const styles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return S.filter(
      (style) =>
        (category === "All" || style.c === category) &&
        (!query || (style.n + style.d + style.b).toLowerCase().includes(query))
    );
  }, [category, search]);

  return (
    <section id="styles" aria-labelledby="lh">
      <h2 id="lh">All styles</h2>
      <p className="sub">Click a color swatch to copy its hex code.</p>
      <div className="tools">
        <div className="chips" role="group" aria-label="Filter by category">
          {CATEGORIES.map((item) => (
            <Chip
              key={item}
              icon={CAT_ICON[item]}
              pressed={category === item}
              onClick={() => onCategoryChange(item)}
            >
              {item}
            </Chip>
          ))}
        </div>
        <label style={{ position: "relative" }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{ position: "absolute", left: 12, top: 13, opacity: 0.6 }}
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search styles"
            aria-label="Search styles"
            style={{ paddingLeft: 34 }}
          />
        </label>
      </div>
      <div className="grid">
        {styles.length ? (
          styles.map((style) => <StyleCard key={style.n} s={style} onCopy={onCopy} />)
        ) : (
          <div className="empty" style={{ gridColumn: "1/-1" }}>
            No styles match that search. Try a different word or clear the filter.
          </div>
        )}
      </div>
    </section>
  );
}
