import { EL } from "../data";

export default function StyleCard({ s, match, onCopy }) {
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
