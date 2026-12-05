import { useMemo } from "react";
import { GraduationCap, Monitor, PenTool, Server } from "lucide-react";
import { Q, S } from "../data";
import Chip from "./Chip.jsx";
import StyleCard from "./StyleCard.jsx";

const OPTION_ICON = { fe: Monitor, be: Server, de: PenTool, st: GraduationCap };

function score(style, answers) {
  const parts = [
    ["r", 3, (answer) => style.r.includes(answer)],
    ["v", 3, (answer) => style.v.includes(answer)],
    ["k", 2, (answer) => style.k.includes(answer)],
    ["e", 2, (answer) => style.e === answer],
  ];
  let earned = 0;
  let possible = 0;

  for (const [key, weight, matches] of parts) {
    if (!answers[key]) continue;
    possible += weight;
    if (matches(answers[key])) earned += weight;
  }

  return possible ? Math.round((earned / possible) * 100) : 0;
}

export default function StyleQuizSection({ answers, onAnswer, onCopy }) {
  const answered = Object.keys(answers).length;
  const top = useMemo(
    () =>
      S.map((style) => [style, score(style, answers)])
        .sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n))
        .slice(0, 3),
    [answers]
  );

  return (
    <section id="quiz" aria-labelledby="qh">
      <h2 id="qh">Tell us about your portfolio</h2>
      <p className="sub">Pick one answer per question. Your matches update as you go.</p>
      {Q.map((question) => (
        <div className="q" key={question.k}>
          <h3>{question.t}</h3>
          <div className="chips" role="group" aria-label={question.t}>
            {question.o.map(([value, label]) => (
              <Chip
                key={value}
                icon={question.k === "r" ? OPTION_ICON[value] : null}
                pressed={answers[question.k] === value}
                onClick={() => onAnswer({ ...answers, [question.k]: value })}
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
          top.map(([style, match]) => (
            <StyleCard key={style.n} s={style} match={match} onCopy={onCopy} />
          ))
        ) : (
          <div className="empty" style={{ gridColumn: "1/-1" }}>
            Answer a question to see your matches.
          </div>
        )}
      </div>
    </section>
  );
}
