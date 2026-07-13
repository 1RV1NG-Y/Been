import { useEffect, useRef, useState } from "react";
import { demoData } from "./demo";
import {
  appliedThisWeek,
  dayDiff,
  initialsOf,
  isActive,
  nextStepLabel,
  uid,
} from "./lib";
import ApplicationModal from "./modals/ApplicationModal";
import DebriefDrawer from "./modals/DebriefDrawer";
import { loadStore, saveStore } from "./store";
import type { Application, Debrief, ProfileData, Store } from "./types";
import ApplicationsView from "./views/ApplicationsView";
import InsightsView from "./views/InsightsView";
import InterviewsView from "./views/InterviewsView";

const SECTIONS = ["Applications", "Interviews", "Insights"] as const;
type Section = (typeof SECTIONS)[number];
const GLYPHS: Record<Section, string> = { Applications: "▦", Interviews: "◫", Insights: "⌁" };

export default function App() {
  const [store, setStore] = useState<Store>(loadStore);
  const [section, setSection] = useState<Section>("Applications");
  const [appModal, setAppModal] = useState<{ open: boolean; editing: Application | null }>({ open: false, editing: null });
  const [debrief, setDebrief] = useState<{ open: boolean; app: Application | null; editing: Debrief | null }>({ open: false, app: null, editing: null });
  const [profileMenu, setProfileMenu] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(0);

  useEffect(() => saveStore(store), [store]);
  useEffect(() => {
    document.documentElement.dataset.theme = store.theme;
  }, [store.theme]);

  const profile = store.profiles.find((p) => p.id === store.activeProfile) ?? store.profiles[0];
  const data: ProfileData = store.data[profile.id];

  const patch = (fn: (d: ProfileData) => ProfileData) =>
    setStore((s) => ({ ...s, data: { ...s.data, [profile.id]: fn(s.data[profile.id]) } }));

  const showToast = (message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  };

  const saveApplication = (app: Application) => {
    const isEdit = data.applications.some((a) => a.id === app.id);
    patch((d) => ({
      ...d,
      applications: isEdit
        ? d.applications.map((a) => (a.id === app.id ? app : a))
        : [app, ...d.applications],
    }));
    setAppModal({ open: false, editing: null });
    showToast(isEdit ? "Changes saved" : "Application added to your pipeline");
  };

  const deleteApplications = (ids: string[]) => {
    patch((d) => ({ ...d, applications: d.applications.filter((a) => !ids.includes(a.id)) }));
    showToast(ids.length > 1 ? `${ids.length} applications removed` : "Application removed");
  };

  const saveDebrief = (entry: Debrief) => {
    const isEdit = data.debriefs.some((x) => x.id === entry.id);
    patch((d) => ({
      ...d,
      debriefs: isEdit
        ? d.debriefs.map((x) => (x.id === entry.id ? entry : x))
        : [entry, ...d.debriefs],
    }));
    setDebrief({ open: false, app: null, editing: null });
    showToast("Debrief saved — nice work reflecting");
  };

  const deleteDebrief = (id: string) => {
    patch((d) => ({ ...d, debriefs: d.debriefs.filter((x) => x.id !== id) }));
    setDebrief({ open: false, app: null, editing: null });
    showToast("Debrief removed");
  };

  const switchProfile = (id: string) => {
    setStore((s) => ({ ...s, activeProfile: id }));
    setProfileMenu(false);
  };

  const resetDemo = () => {
    setStore((s) => ({ ...s, data: { ...s.data, demo: demoData() } }));
    setProfileMenu(false);
    showToast("Demo data restored");
  };

  const commitGoal = (value: string) => {
    const n = Math.max(1, Math.min(99, parseInt(value, 10) || data.weeklyGoal));
    patch((d) => ({ ...d, weeklyGoal: n }));
    setEditingGoal(false);
  };

  const activeCount = data.applications.filter(isActive).length;
  const weekCount = appliedThisWeek(data.applications);
  const goalPct = Math.min(100, Math.round((weekCount / data.weeklyGoal) * 100));
  const goalMessage =
    data.applications.length === 0
      ? "Log applications to track your pace."
      : weekCount >= data.weeklyGoal
        ? "Goal met — take the evening off."
        : `${data.weeklyGoal - weekCount} more application${data.weeklyGoal - weekCount === 1 ? "" : "s"} to stay on pace.`;

  const upcoming = data.applications
    .filter((a) => isActive(a) && a.nextDate && dayDiff(a.nextDate) >= 0)
    .sort((a, b) => (a.nextDate + a.nextTime).localeCompare(b.nextDate + b.nextTime));
  const dueSoon = upcoming.filter((a) => dayDiff(a.nextDate) <= 2);

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">B</span>
          <span>Been</span>
        </div>
        <nav aria-label="Primary navigation">
          {SECTIONS.map((item) => (
            <button
              key={item}
              className={section === item ? "nav-item active" : "nav-item"}
              onClick={() => setSection(item)}
            >
              <span className="nav-glyph" aria-hidden="true">{GLYPHS[item]}</span>
              {item}
              {item === "Applications" && activeCount > 0 && (
                <span className="nav-count">{activeCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="progress-card">
          <div className="progress-head">
            <span>Weekly goal</span>
            {editingGoal ? (
              <input
                className="goal-input"
                type="number"
                min={1}
                max={99}
                autoFocus
                defaultValue={data.weeklyGoal}
                onBlur={(e) => commitGoal(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                aria-label="Weekly application goal"
              />
            ) : (
              <strong>
                <button className="goal-edit" onClick={() => setEditingGoal(true)} title="Edit weekly goal">
                  {weekCount} / {data.weeklyGoal}
                </button>
              </strong>
            )}
          </div>
          <div className="progress-track"><i style={{ width: `${goalPct}%` }} /></div>
          <p>{goalMessage}</p>
        </div>
        <div className="profile-wrap">
          {profileMenu && (
            <>
              <div className="pop-backdrop" onClick={() => setProfileMenu(false)} />
              <div className="menu profile-pop" role="menu">
                {store.profiles.map((p) => (
                  <button key={p.id} className="menu-item" onClick={() => switchProfile(p.id)}>
                    <span className="avatar">{initialsOf(p.name)}</span>
                    <span className="menu-text">
                      <strong>{p.name}</strong>
                      <small>{p.email}</small>
                    </span>
                    {p.id === profile.id && <b>✓</b>}
                  </button>
                ))}
                <div className="menu-divider" />
                <button className="menu-item plain" onClick={resetDemo}>Reset demo data</button>
              </div>
            </>
          )}
          <button className="profile" onClick={() => setProfileMenu((v) => !v)}>
            <span className="avatar">{initialsOf(profile.name)}</span>
            <span>
              <strong>{profile.name}</strong>
              <small>{profile.email}</small>
            </span>
            <b>•••</b>
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR JOB SEARCH</p>
            <h1>{section}</h1>
          </div>
          <div className="top-actions">
            <button
              className="icon-button"
              onClick={() => setStore((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))}
              aria-label={store.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {store.theme === "dark" ? "☀" : "☾"}
            </button>
            <div className="notif-wrap">
              <button className="icon-button" onClick={() => setNotifsOpen((v) => !v)} aria-label="Upcoming steps">
                ◌{dueSoon.length > 0 && <span className="notification-dot" />}
              </button>
              {notifsOpen && (
                <>
                  <div className="pop-backdrop" onClick={() => setNotifsOpen(false)} />
                  <div className="menu notif-pop">
                    <div className="menu-title">COMING UP</div>
                    {upcoming.length === 0 ? (
                      <p className="menu-empty">Nothing scheduled yet.</p>
                    ) : (
                      upcoming.slice(0, 5).map((a) => (
                        <div key={a.id} className="notif-item">
                          <strong>{a.company}</strong>
                          <span>{nextStepLabel(a).label}</span>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
            <button className="primary-button" onClick={() => setAppModal({ open: true, editing: null })}>
              <span>＋</span> Add application
            </button>
          </div>
        </header>

        {section === "Applications" && (
          <ApplicationsView
            key={profile.id}
            data={data}
            onAdd={() => setAppModal({ open: true, editing: null })}
            onEdit={(a) => setAppModal({ open: true, editing: a })}
            onDelete={deleteApplications}
            onDebrief={(a) => setDebrief({ open: true, app: a, editing: null })}
          />
        )}
        {section === "Interviews" && (
          <InterviewsView
            key={profile.id}
            data={data}
            onWrite={() => setDebrief({ open: true, app: null, editing: null })}
            onOpen={(d) => setDebrief({ open: true, app: null, editing: d })}
          />
        )}
        {section === "Insights" && (
          <InsightsView key={profile.id} data={data} onAdd={() => setAppModal({ open: true, editing: null })} />
        )}
      </section>

      {appModal.open && (
        <ApplicationModal
          editing={appModal.editing}
          onClose={() => setAppModal({ open: false, editing: null })}
          onSave={saveApplication}
        />
      )}
      {debrief.open && (
        <DebriefDrawer
          apps={data.applications}
          app={debrief.app}
          editing={debrief.editing}
          lastImprove={debrief.editing ? "" : (data.debriefs[0]?.improve ?? "")}
          onClose={() => setDebrief({ open: false, app: null, editing: null })}
          onSave={saveDebrief}
          onDelete={deleteDebrief}
          makeId={uid}
        />
      )}
      {toast && (
        <div className="toast">
          <span>✓</span>
          {toast}
        </div>
      )}
    </main>
  );
}
