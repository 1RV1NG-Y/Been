import { useState } from "react";
import { companyTone, initialsOf, MOOD_META, questionBank, relativeDay, sortDebriefs } from "../lib";
import type { Debrief, ProfileData } from "../types";

interface Props {
  data: ProfileData;
  onWrite: () => void;
  onOpen: (debrief: Debrief) => void;
}

export default function InterviewsView({ data, onWrite, onOpen }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState<number | null>(null);

  const debriefs = sortDebriefs(data.debriefs);
  const shown = showAll ? debriefs : debriefs.slice(0, 4);
  const bank = questionBank(data.debriefs);

  const practiceNext = () => {
    if (bank.length < 2) return;
    let n = practiceIdx;
    while (n === practiceIdx) n = Math.floor(Math.random() * bank.length);
    setPracticeIdx(n);
  };

  return (
    <section className="interview-view">
      <div className="interview-intro">
        <div>
          <span className="section-kicker">LEARN FROM EVERY ROUND</span>
          <h2>Your interview memory, organized.</h2>
          <p>Capture the questions, honest reflections, and signals that make your next interview stronger.</p>
        </div>
        <button className="primary-button" onClick={onWrite}>＋ Write a debrief</button>
      </div>
      <div className="interview-layout">
        <div className="debrief-list">
          <div className="section-heading">
            <h3>Recent debriefs</h3>
            {debriefs.length > 4 && (
              <button onClick={() => setShowAll((v) => !v)}>{showAll ? "Show fewer" : "View all"}</button>
            )}
          </div>
          {debriefs.length === 0 ? (
            <div className="empty-hero">
              <span className="empty-glyph">◫</span>
              <h3>No debriefs yet</h3>
              <p>The five minutes after an interview are worth more than an hour a week later. Your first one starts the memory.</p>
              <button className="secondary-button" onClick={onWrite}>Write your first debrief →</button>
            </div>
          ) : (
            shown.map((d) => {
              const mood = MOOD_META[d.mood];
              const note = d.improve || d.wentWell || d.questions.split("\n")[0];
              return (
                <article className="debrief-card" key={d.id}>
                  <span className={`company-logo tone-${companyTone(d.company)}`}>{initialsOf(d.company)}</span>
                  <div className="debrief-main">
                    <div>
                      <strong>{d.company} · {d.round}</strong>
                      <span>{relativeDay(d.date)}</span>
                    </div>
                    <p>{note}</p>
                    <span className={`reflection-tag tone-${mood.tone}`}>{mood.label}</span>
                  </div>
                  <button onClick={() => onOpen(d)} aria-label={`Open ${d.company} debrief`}>→</button>
                </article>
              );
            })
          )}
        </div>
        <aside className="question-bank">
          <div className="section-heading">
            <h3>Questions to revisit</h3>
            <span>{bank.length} saved</span>
          </div>
          {bank.length === 0 ? (
            <p className="bank-empty">Questions you record in debriefs collect here, ready to practice before the next round.</p>
          ) : (
            bank.slice(0, 8).map((q, i) => (
              <div className="question" key={q}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p>{q}</p>
              </div>
            ))
          )}
          {bank.length > 0 && (
            <button className="secondary-button" onClick={() => setPracticeIdx(Math.floor(Math.random() * bank.length))}>
              Practice saved questions →
            </button>
          )}
        </aside>
      </div>

      {practiceIdx !== null && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setPracticeIdx(null)}>
          <section
            className="modal practice-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <span className="section-kicker">PRACTICE · {practiceIdx + 1} OF {bank.length}</span>
                <h2 id="practice-title">Answer out loud</h2>
              </div>
              <button onClick={() => setPracticeIdx(null)} aria-label="Close">×</button>
            </div>
            <div className="practice-q"><p>“{bank[practiceIdx]}”</p></div>
            <div className="modal-actions">
              <button className="text-button" onClick={() => setPracticeIdx(null)}>Done</button>
              {bank.length > 1 && (
                <button className="primary-button" onClick={practiceNext}>Another →</button>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
