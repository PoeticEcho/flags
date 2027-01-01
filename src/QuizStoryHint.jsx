import {adjacentStoryIndex} from "./learning-data.js";
import {useState} from "react";
import {BookOpen, CaretLeft, CaretRight} from "@phosphor-icons/react";

export default function QuizStoryHint({id, facts, storyNumber, language}) {
  const [index, setIndex] = useState(storyNumber - 1);
  const ko = language === "ko";
  const move = step => setIndex(i => adjacentStoryIndex(facts, i, step));
  const title = ko ? `이야기 ${index + 1}편` : `Story ${index + 1}`;
  const hint = index + 1 === storyNumber;

  return (
    <section className="quiz-story-hint" aria-label={ko ? "이야기 힌트" : "Story hint"}>
      <div className="hint-toolbar">
        <strong>
          <BookOpen size={22} weight="duotone" aria-hidden="true"/>
          {title}
          {hint && <small>{ko ? "힌트" : "Hint"}</small>}
        </strong>
        <button type="button" onClick={() => move(-1)} aria-label={ko ? "이전 이야기" : "Previous story"}>
          <CaretLeft size={15} weight="bold" aria-hidden="true"/>{ko ? "이전" : "Prev"}
        </button>
        <button type="button" onClick={() => move(1)} aria-label={ko ? "다음 이야기" : "Next story"}>
          {ko ? "다음" : "Next"}<CaretRight size={15} weight="bold" aria-hidden="true"/>
        </button>
      </div>
      <div id={id} className="hint-passage" aria-live="polite" aria-atomic="true">
        <span className="sr-only">{title}{hint && (ko ? " 힌트" : " hint")}. </span>
        {/* Share one grid cell so the arrows stay put when the text length changes. */}
        {facts.map((fact, i) => (
          <p key={i} aria-hidden={i !== index}>{fact[language]}</p>
        ))}
      </div>
    </section>
  );
}
