import { useEffect, useState } from "react";
import { todayISO } from "../lib";
import type { Application, Debrief, Mood, Stage } from "../types";
import { MOODS } from "../types";

const MOOD_GLYPHS = ["◔", "◑", "◕", "●"];

function roundFromStage(stage: Stage): string {
  switch (stage) {
    case "Recruiter screen":
      return "Recruiter screen";
    case "Take-home":
      return "Take-home review";
    case "On-site":
      return "On-site";
    default:
      return "";
  }
}

interface Props {
  apps: Application[];
  /** application this debrief is about, when launched from a row or the next-interview card */
  app: Application | null;
  /** existing debrief being edited, when launched from the debrief list */
  editing: Debrief | null;
  lastImprove: string;
  onClose: () => void;
  onSave: (d: Debrief) => void;
  onDelete: (id: string) => void;
  makeId: () => string;
}

export default function DebriefDrawer({ apps, app, editing, lastImprove, onClose, onSave, onDelete, makeId }: Props) {
  const [f, setF] = useState<Debrief>(
    () =>
      editing ?? {
        id: makeId(),
        applicationId: app?.id ?? "",
        company: app?.company ?? "",
        round: app ? roundFromStage(app.stage) : "",
        date: todayISO(),
        mood: "Good",
        questions: "",
        wentWell: "",
        improve: "",
        createdAt: Date.now(),
      },
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const lockCompany = Boolean(app || editing);
  const valid = f.company.trim() !== "";

  const save = () => {
    if (!valid) return;
    const company = f.company.trim();
    const match = apps.find((a) => a.company.toLowerCase() === company.toLowerCase());
    onSave({ ...f, company, applicationId: f.applicationId || (match?.id ?? "") });
  };

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="debrief-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <button className="close-circle" onClick={onClose} aria-label="Close">×</button>
          <span className="section-kicker">
            INTERVIEW DEBRIEF{f.company ? ` · ${f.company.toUpperCase()}` : ""}
          </span>
          <h2 id="debrief-title">How did it really go?</h2>
          <p>Take five minutes while it is fresh. Messy notes are perfect.</p>
        </div>
        <div className="drawer-content">
          <div className="drawer-row">
            {!lockCompany && (
              <label>
                <span>Company</span>
                <input
                  type="text"
                  list="debrief-companies"
                  autoFocus
                  placeholder="Which company?"
                  value={f.company}
                  onChange={(e) => setF({ ...f, company: e.target.value })}
                />
                <datalist id="debrief-companies">
                  {apps.map((a) => (
                    <option key={a.id} value={a.company} />
                  ))}
                </datalist>
              </label>
            )}
            <label>
              <span>Round</span>
              <input
                type="text"
                placeholder="e.g. Portfolio review"
                value={f.round}
                onChange={(e) => setF({ ...f, round: e.target.value })}
              />
            </label>
            <label>
              <span>Date</span>
              <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
            </label>
          </div>
          <label>
            <span>What did they ask?</span>
            <textarea
              autoFocus={lockCompany}
              placeholder={"One question per line — rough fragments are fine…"}
              value={f.questions}
              onChange={(e) => setF({ ...f, questions: e.target.value })}
            />
          </label>
          <label>
            <span>How did you feel?</span>
            <div className="mood-row">
              {MOODS.map((mood, i) => (
                <button
                  type="button"
                  key={mood}
                  className={f.mood === mood ? "mood-selected" : ""}
                  onClick={() => setF({ ...f, mood: mood as Mood })}
                >
                  {MOOD_GLYPHS[i]}
                  <small>{mood}</small>
                </button>
              ))}
            </div>
          </label>
          <label>
            <span>What went well?</span>
            <textarea
              placeholder="A moment, answer, or connection worth remembering…"
              value={f.wentWell}
              onChange={(e) => setF({ ...f, wentWell: e.target.value })}
            />
          </label>
          <label>
            <span>What would you change next time?</span>
            <textarea
              placeholder="Be specific and kind to yourself…"
              value={f.improve}
              onChange={(e) => setF({ ...f, improve: e.target.value })}
            />
          </label>
          {lastImprove && (
            <div className="debrief-prompt">
              <span>✦</span>
              <div>
                <strong>A pattern worth noticing</strong>
                <p>Last time you wanted to work on: “{lastImprove}”</p>
              </div>
            </div>
          )}
        </div>
        <div className="drawer-actions">
          {editing && (
            <button
              className="text-button danger"
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                  return;
                }
                onDelete(editing.id);
              }}
            >
              {confirmDelete ? "Click again to confirm" : "Delete"}
            </button>
          )}
          <button className="text-button" onClick={onClose}>Cancel</button>
          <button className="primary-button" onClick={save} disabled={!valid}>
            {editing ? "Save changes" : "Finish debrief"}
          </button>
        </div>
      </aside>
    </div>
  );
}
