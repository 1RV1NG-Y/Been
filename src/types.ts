export const STAGES = [
  "Interested",
  "Applied",
  "Recruiter screen",
  "Take-home",
  "On-site",
  "Offer",
  "Rejected",
] as const;
export type Stage = (typeof STAGES)[number];

export const MOODS = ["Rough", "Mixed", "Good", "Strong"] as const;
export type Mood = (typeof MOODS)[number];

export const SOURCES = [
  "Referral",
  "LinkedIn",
  "Careers page",
  "Wellfound",
  "Recruiter outreach",
  "Other",
] as const;

export interface Application {
  id: string;
  company: string;
  role: string;
  stage: Stage;
  /** YYYY-MM-DD; empty while the stage is still Interested */
  appliedOn: string;
  nextStep: string;
  /** YYYY-MM-DD; empty when nothing is scheduled */
  nextDate: string;
  /** HH:mm; empty when the next step has no set time */
  nextTime: string;
  source: string;
  link: string;
  notes: string;
  createdAt: number;
}

export interface Debrief {
  id: string;
  /** id of the matching application, or "" for ad-hoc entries */
  applicationId: string;
  company: string;
  round: string;
  /** YYYY-MM-DD */
  date: string;
  mood: Mood;
  /** raw text, one question per line */
  questions: string;
  wentWell: string;
  improve: string;
  createdAt: number;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
}

export interface ProfileData {
  applications: Application[];
  debriefs: Debrief[];
  weeklyGoal: number;
}

export interface Store {
  version: 1;
  activeProfile: string;
  theme: "light" | "dark";
  profiles: Profile[];
  data: Record<string, ProfileData>;
}
