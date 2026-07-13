import { useEffect, useState } from "react";
import { todayISO, uid } from "../lib";
import type { Application, Stage } from "../types";
import { SOURCES, STAGES } from "../types";

interface Props {
  editing: Application | null;
  onClose: () => void;
  onSave: (app: Application) => void;
}

export default function ApplicationModal({ editing, onClose, onSave }: Props) {
  const [f, setF] = useState<Application>(
    () =>
      editing ?? {
        id: uid(),
        company: "",
        role: "",
        stage: "Applied",
        appliedOn: todayISO(),
        nextStep: "",
        nextDate: "",
        nextTime: "",
        source: "LinkedIn",
        link: "",
        notes: "",
        createdAt: Date.now(),
      },
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set =
    (key: keyof Application) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [key]: e.target.value });

  const valid = f.company.trim() !== "" && f.role.trim() !== "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onSave({ ...f, company: f.company.trim(), role: f.role.trim() });
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <form onSubmit={submit}>
          <div className="modal-head">
            <div>
              <span className="section-kicker">{editing ? "IN YOUR PIPELINE" : "NEW OPPORTUNITY"}</span>
              <h2 id="add-title">{editing ? "Edit application" : "Add an application"}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
          <div className="form-grid">
            <label>
              <span>Company</span>
              <input autoFocus={!editing} placeholder="e.g. Airbnb" value={f.company} onChange={set("company")} />
            </label>
            <label>
              <span>Role</span>
              <input placeholder="e.g. Product Designer" value={f.role} onChange={set("role")} />
            </label>
            <label>
              <span>Stage</span>
              <select value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value as Stage })}>
                {STAGES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Date applied</span>
              <input type="date" value={f.appliedOn} onChange={set("appliedOn")} />
            </label>
            <label>
              <span>Source</span>
              <select value={f.source} onChange={set("source")}>
                {SOURCES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Next step</span>
              <input placeholder="e.g. Recruiter call" value={f.nextStep} onChange={set("nextStep")} />
            </label>
            <label className="full">
              <span>Next step date & time</span>
              <div className="form-row2">
                <input type="date" aria-label="Next step date" value={f.nextDate} onChange={set("nextDate")} />
                <input type="time" aria-label="Next step time" value={f.nextTime} onChange={set("nextTime")} />
              </div>
            </label>
            <label className="full">
              <span>Job link</span>
              <input type="url" placeholder="https://…" value={f.link} onChange={set("link")} />
            </label>
            <label className="full">
              <span>Notes</span>
              <textarea placeholder="What makes this role interesting?" value={f.notes} onChange={set("notes")} />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="text-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button" disabled={!valid}>
              {editing ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
