import type { Application, Debrief, Mood, Stage } from "./types";
import { STAGES } from "./types";

const DAY = 86_400_000;

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function isoDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export const todayISO = () => isoDate(new Date());
export const daysFromNow = (n: number) => isoDate(new Date(Date.now() + n * DAY));

/** Parse YYYY-MM-DD as local midnight (Date.parse would read it as UTC). */
function parseLocal(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function fmtShort(iso: string): string {
  if (!iso) return "—";
  return parseLocal(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function fmtTime(hhmm: string): string {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Whole days between today and the given date; 0 = today, negative = past. */
export function dayDiff(iso: string): number {
  return Math.round((parseLocal(iso).getTime() - parseLocal(todayISO()).getTime()) / DAY);
}

export function relativeDay(iso: string): string {
  const diff = dayDiff(iso);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1 && diff < 7)
    return parseLocal(iso).toLocaleDateString("en-US", { weekday: "long" });
  return fmtShort(iso);
}

export function nextStepLabel(app: Application): { label: string; tone: "" | "hot" | "warn" } {
  const { nextStep, nextDate, nextTime } = app;
  if (!nextStep && !nextDate) return { label: "—", tone: "" };
  if (!nextDate) return { label: nextStep, tone: "" };
  const when = relativeDay(nextDate) + (nextTime ? `, ${fmtTime(nextTime)}` : "");
  const diff = dayDiff(nextDate);
  const tone = diff <= 1 ? "hot" : diff <= 3 ? "warn" : "";
  return { label: nextStep ? `${nextStep} · ${when}` : when, tone };
}

const TONES = ["purple", "blue", "teal", "slate", "rose", "amber"] as const;

export function companyTone(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return TONES[h % TONES.length];
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export const STAGE_TONES: Record<Stage, string> = {
  Interested: "slate",
  Applied: "slate",
  "Recruiter screen": "teal",
  "Take-home": "blue",
  "On-site": "purple",
  Offer: "green",
  Rejected: "rose",
};

export const stageIndex = (s: Stage) => STAGES.indexOf(s);
export const isActive = (a: Application) => a.stage !== "Rejected";
export const reachedInterview = (a: Application) =>
  a.stage !== "Rejected" && stageIndex(a.stage) >= stageIndex("Recruiter screen");
/** Stages whose next step is an actual conversation. */
export const isMeetingStage = (s: Stage) => s === "Recruiter screen" || s === "On-site";

export function startOfWeekISO(): string {
  const now = new Date();
  const sinceMonday = (now.getDay() + 6) % 7;
  return isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - sinceMonday));
}

export function appliedThisWeek(apps: Application[]): number {
  const start = startOfWeekISO();
  return apps.filter((a) => a.appliedOn && a.appliedOn >= start).length;
}

export function interviewRate(apps: Application[]): {
  pct: number;
  interviews: number;
  applied: number;
} {
  const applied = apps.filter((a) => a.appliedOn).length;
  const interviews = apps.filter(reachedInterview).length;
  return { pct: applied ? Math.round((interviews / applied) * 100) : 0, interviews, applied };
}

export function nextUp(apps: Application[]): Application | null {
  const today = todayISO();
  const upcoming = apps.filter((a) => isActive(a) && a.nextDate && a.nextDate >= today);
  upcoming.sort((a, b) => (a.nextDate + a.nextTime).localeCompare(b.nextDate + b.nextTime));
  return upcoming[0] ?? null;
}

/** Applications submitted per day over the last 7 days, oldest first. */
export function last7DayCounts(apps: Application[]): number[] {
  const counts = new Array<number>(7).fill(0);
  for (const a of apps) {
    if (!a.appliedOn) continue;
    const ago = -dayDiff(a.appliedOn);
    if (ago >= 0 && ago < 7) counts[6 - ago]++;
  }
  return counts;
}

export interface SourceStat {
  source: string;
  total: number;
  advanced: number;
  pct: number;
}

export function sourceBreakdown(apps: Application[]): SourceStat[] {
  const groups = new Map<string, { total: number; advanced: number }>();
  for (const a of apps) {
    if (!a.appliedOn) continue;
    const g = groups.get(a.source) ?? { total: 0, advanced: 0 };
    g.total++;
    if (reachedInterview(a)) g.advanced++;
    groups.set(a.source, g);
  }
  return [...groups.entries()]
    .map(([source, g]) => ({ source, ...g, pct: Math.round((g.advanced / g.total) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.total - a.total);
}

const FUNNEL: Stage[] = ["Applied", "Recruiter screen", "Take-home", "On-site"];
export const STAGE_PLURAL: Record<string, string> = {
  Applied: "Applications",
  "Recruiter screen": "Recruiter screens",
  "Take-home": "Take-homes",
  "On-site": "On-sites",
};

export function stageAdvancement(apps: Application[]) {
  const active = apps.filter((a) => a.stage !== "Rejected" && a.appliedOn);
  return FUNNEL.map((stage) => {
    const i = stageIndex(stage);
    const reached = active.filter((a) => stageIndex(a.stage) >= i).length;
    const advanced = active.filter((a) => stageIndex(a.stage) > i).length;
    return { stage, reached, advanced, pct: reached ? Math.round((advanced / reached) * 100) : 0 };
  });
}

export const MOOD_SCORE: Record<Mood, number> = { Rough: 1, Mixed: 2, Good: 3, Strong: 4 };
export const MOOD_META: Record<Mood, { label: string; tone: string }> = {
  Rough: { label: "Rough", tone: "rose" },
  Mixed: { label: "Mixed", tone: "amber" },
  Good: { label: "Promising", tone: "blue" },
  Strong: { label: "Felt strong", tone: "green" },
};

export const sortDebriefs = (debriefs: Debrief[]) =>
  [...debriefs].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

/** Unique questions across all debriefs, newest first. */
export function questionBank(debriefs: Debrief[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const d of sortDebriefs(debriefs)) {
    for (const raw of d.questions.split("\n")) {
      const q = raw.trim();
      if (!q || seen.has(q.toLowerCase())) continue;
      seen.add(q.toLowerCase());
      out.push(q);
    }
  }
  return out;
}
