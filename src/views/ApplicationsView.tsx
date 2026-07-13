import { useEffect, useMemo, useState } from "react";
import {
  appliedThisWeek,
  companyTone,
  fmtShort,
  fmtTime,
  initialsOf,
  interviewRate,
  isActive,
  isMeetingStage,
  last7DayCounts,
  nextStepLabel,
  nextUp,
  relativeDay,
  STAGE_TONES,
} from "../lib";
import type { Application, ProfileData, Stage } from "../types";
import { STAGES } from "../types";

const PAGE_SIZE = 8;

function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className={`stage tone-${STAGE_TONES[stage]}`}>
      <i />
      {stage}
    </span>
  );
}

function CompanyCell({ app }: { app: Application }) {
  return (
    <div className="company-cell">
      <span className={`company-logo tone-${companyTone(app.company)}`}>{initialsOf(app.company)}</span>
      <div>
        <strong>{app.company}</strong>
        <small>{app.role}</small>
      </div>
    </div>
  );
}

interface Props {
  data: ProfileData;
  onAdd: () => void;
  onEdit: (app: Application) => void;
  onDelete: (ids: string[]) => void;
  onDebrief: (app: Application) => void;
}

export default function ApplicationsView({ data, onAdd, onEdit, onDelete, onDebrief }: Props) {
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("All stages");
  const [view, setView] = useState<"table" | "board">("table");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [rowMenu, setRowMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [confirmRow, setConfirmRow] = useState(false);

  const apps = data.applications;

  const filtered = useMemo(
    () =>
      apps.filter((a) => {
        const matchesQuery = `${a.company} ${a.role}`.toLowerCase().includes(query.toLowerCase());
        const matchesStage = stageFilter === "All stages" || a.stage === stageFilter;
        return matchesQuery && matchesStage;
      }),
    [apps, query, stageFilter],
  );

  useEffect(() => {
    setPage(1);
    setSelected(new Set());
    setConfirmBulk(false);
  }, [query, stageFilter, view]);

  // Drop selections that no longer exist (e.g. after a delete).
  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((id) => apps.some((a) => a.id === id)));
      return next.size === prev.size ? prev : next;
    });
  }, [apps]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageApps = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageIds = pageApps.map((a) => a.id);
  const allChecked = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });

  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const openRowMenu = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setConfirmRow(false);
    setRowMenu(rowMenu?.id === id ? null : { id, x: r.right, y: r.bottom + 6 });
  };

  const menuApp = rowMenu ? apps.find((a) => a.id === rowMenu.id) : undefined;

  const activeCount = apps.filter(isActive).length;
  const weekCount = appliedThisWeek(apps);
  const rate = interviewRate(apps);
  const next = nextUp(apps);
  const bars = last7DayCounts(apps);
  const maxBar = Math.max(...bars);

  return (
    <>
      <section className="metric-grid" aria-label="Application summary">
        <article className="metric-card">
          <span className="metric-label">Active applications</span>
          <div>
            <strong>{activeCount}</strong>
            {weekCount > 0 && <em className="positive">↑ {weekCount} this week</em>}
          </div>
          <div className="mini-bars" aria-hidden="true">
            {bars.map((c, i) => (
              <i
                key={i}
                className={i === 6 && c > 0 ? "strong" : ""}
                style={{ height: maxBar > 0 ? 5 + Math.round((c / maxBar) * 30) : 5 }}
              />
            ))}
          </div>
        </article>
        <article className="metric-card">
          <span className="metric-label">Interview rate</span>
          <div>
            <strong>{rate.pct}%</strong>
          </div>
          <p>
            {rate.applied === 0
              ? "No applications submitted yet"
              : `${rate.interviews} interview${rate.interviews === 1 ? "" : "s"} from ${rate.applied} application${rate.applied === 1 ? "" : "s"}`}
          </p>
        </article>
        <article className="metric-card next-card">
          <div className="next-icon">{next ? initialsOf(next.company)[0] : "◌"}</div>
          {next ? (
            <>
              <div>
                <span className="metric-label">{isMeetingStage(next.stage) ? "NEXT INTERVIEW" : "NEXT UP"}</span>
                <strong>{next.company} · {next.stage}</strong>
                <p>
                  {relativeDay(next.nextDate)}
                  {next.nextTime ? ` at ${fmtTime(next.nextTime)}` : ""}
                  {next.nextStep ? ` — ${next.nextStep}` : ""}
                </p>
              </div>
              <button onClick={() => onDebrief(next)}>
                Prepare <span>→</span>
              </button>
            </>
          ) : (
            <div>
              <span className="metric-label">NEXT UP</span>
              <strong>Nothing scheduled</strong>
              <p>Add a next step to an application to see it here.</p>
            </div>
          )}
        </article>
      </section>

      <section className="table-card">
        {apps.length === 0 ? (
          <div className="empty-hero">
            <span className="empty-glyph">▦</span>
            <h3>No applications yet</h3>
            <p>Every search starts with one. Add the first role you are eyeing — even “interested” counts.</p>
            <button className="primary-button" onClick={onAdd}>
              <span>＋</span> Track your first application
            </button>
          </div>
        ) : (
          <>
            <div className="table-toolbar">
              <div className="search">
                <span>⌕</span>
                <input
                  aria-label="Search applications"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search company or role…"
                />
              </div>
              <select aria-label="Filter by stage" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                {["All stages", ...STAGES].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <div className="view-toggle">
                <button className={view === "table" ? "selected" : ""} aria-label="Table view" onClick={() => setView("table")}>▤</button>
                <button className={view === "board" ? "selected" : ""} aria-label="Board view" onClick={() => setView("board")}>▦</button>
              </div>
            </div>

            {view === "table" ? (
              <>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th className="check-cell">
                          <input type="checkbox" aria-label="Select page" checked={allChecked} onChange={togglePage} />
                        </th>
                        <th>Company & role</th>
                        <th>Stage</th>
                        <th>Applied</th>
                        <th>Next step</th>
                        <th>Source</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {pageApps.map((a) => {
                        const step = nextStepLabel(a);
                        return (
                          <tr key={a.id}>
                            <td className="check-cell">
                              <input
                                type="checkbox"
                                aria-label={`Select ${a.company}`}
                                checked={selected.has(a.id)}
                                onChange={() => toggleOne(a.id)}
                              />
                            </td>
                            <td><CompanyCell app={a} /></td>
                            <td><StageBadge stage={a.stage} /></td>
                            <td className="muted">{fmtShort(a.appliedOn)}</td>
                            <td><span className={step.tone ? `next-step ${step.tone}` : "next-step"}>{step.label}</span></td>
                            <td className="muted">{a.source}</td>
                            <td>
                              <button
                                className="row-menu"
                                aria-label={`Options for ${a.company}`}
                                onClick={(e) => openRowMenu(a.id, e)}
                              >
                                •••
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filtered.length === 0 && (
                        <tr>
                          <td colSpan={7} className="empty-state">No applications match those filters.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="table-footer">
                  <span>
                    {filtered.length === 0
                      ? "Showing 0 applications"
                      : `Showing ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, filtered.length)} of ${filtered.length} application${filtered.length === 1 ? "" : "s"}`}
                  </span>
                  {pages > 1 && (
                    <div>
                      <button disabled={current <= 1} onClick={() => setPage(current - 1)}>←</button>
                      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                        <button key={n} className={n === current ? "page-active" : ""} onClick={() => setPage(n)}>
                          {n}
                        </button>
                      ))}
                      <button disabled={current >= pages} onClick={() => setPage(current + 1)}>→</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="board-scroll">
                <div className="board">
                  {STAGES.map((s) => {
                    const col = filtered.filter((a) => a.stage === s);
                    return (
                      <div className={s === "Rejected" ? "board-col rejected" : "board-col"} key={s}>
                        <div className="board-col-head">
                          <StageBadge stage={s} />
                          <span>{col.length}</span>
                        </div>
                        {col.map((a) => {
                          const step = nextStepLabel(a);
                          return (
                            <button className="board-card" key={a.id} onClick={() => onEdit(a)}>
                              <CompanyCell app={a} />
                              {step.label !== "—" && (
                                <span className={step.tone ? `next-step ${step.tone}` : "next-step"}>{step.label}</span>
                              )}
                            </button>
                          );
                        })}
                        {col.length === 0 && <div className="board-empty">—</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {rowMenu && menuApp && (
        <>
          <div className="pop-backdrop" onClick={() => setRowMenu(null)} />
          <div
            className="menu"
            role="menu"
            style={{ position: "fixed", top: rowMenu.y, right: Math.max(8, window.innerWidth - rowMenu.x) }}
          >
            <button className="menu-item plain" onClick={() => { setRowMenu(null); onEdit(menuApp); }}>Edit</button>
            <button className="menu-item plain" onClick={() => { setRowMenu(null); onDebrief(menuApp); }}>Write debrief</button>
            <button
              className="menu-item plain danger"
              onClick={() => {
                if (!confirmRow) {
                  setConfirmRow(true);
                  return;
                }
                setRowMenu(null);
                onDelete([menuApp.id]);
              }}
            >
              {confirmRow ? "Click again to confirm" : "Delete"}
            </button>
          </div>
        </>
      )}

      {selected.size > 0 && (
        <div className="bulk-bar">
          <span>{selected.size} selected</span>
          <button className="text-button" onClick={() => { setSelected(new Set()); setConfirmBulk(false); }}>
            Clear
          </button>
          <button
            className="bulk-delete"
            onClick={() => {
              if (!confirmBulk) {
                setConfirmBulk(true);
                return;
              }
              onDelete([...selected]);
              setSelected(new Set());
              setConfirmBulk(false);
            }}
          >
            {confirmBulk ? "Click again to confirm" : "Delete"}
          </button>
        </div>
      )}
    </>
  );
}
