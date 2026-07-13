import { daysFromNow, uid } from "./lib";
import type { Application, Debrief, ProfileData } from "./types";

export function emptyData(): ProfileData {
  return { applications: [], debriefs: [], weeklyGoal: 10 };
}

/**
 * Seed data for the demo profile. Dates are computed relative to "now" at seed
 * time so the pipeline always looks current (upcoming interview tomorrow, etc.).
 */
export function demoData(): ProfileData {
  const now = Date.now();
  let seq = 0;
  const app = (a: Omit<Application, "id" | "createdAt">): Application => ({
    ...a,
    id: uid(),
    createdAt: now - seq++ * 60_000,
  });

  const applications: Application[] = [
    app({ company: "Airbnb", role: "Staff Product Designer", stage: "Applied", appliedOn: daysFromNow(-1), nextStep: "Follow up", nextDate: daysFromNow(6), nextTime: "", source: "LinkedIn", link: "", notes: "" }),
    app({ company: "Anthropic", role: "Product Designer, Claude", stage: "Applied", appliedOn: daysFromNow(-3), nextStep: "", nextDate: "", nextTime: "", source: "Careers page", link: "", notes: "Dream team — tailor the portfolio intro." }),
    app({ company: "Raycast", role: "Design Engineer", stage: "Interested", appliedOn: "", nextStep: "Tailor portfolio", nextDate: daysFromNow(3), nextTime: "", source: "Other", link: "", notes: "" }),
    app({ company: "Linear", role: "Product Designer", stage: "On-site", appliedOn: daysFromNow(-16), nextStep: "On-site interview", nextDate: daysFromNow(1), nextTime: "10:30", source: "Referral", link: "", notes: "Panel of four, portfolio deep-dive first." }),
    app({ company: "Vercel", role: "Senior UX Designer", stage: "Take-home", appliedOn: daysFromNow(-19), nextStep: "Take-home due", nextDate: daysFromNow(2), nextTime: "18:00", source: "LinkedIn", link: "", notes: "" }),
    app({ company: "Stripe", role: "Product Designer", stage: "Recruiter screen", appliedOn: daysFromNow(-22), nextStep: "Recruiter call", nextDate: daysFromNow(4), nextTime: "15:00", source: "Careers page", link: "", notes: "" }),
    app({ company: "Notion", role: "Product Designer, Growth", stage: "Applied", appliedOn: daysFromNow(-25), nextStep: "Follow up", nextDate: daysFromNow(2), nextTime: "", source: "Wellfound", link: "", notes: "" }),
    app({ company: "Figma", role: "Product Designer", stage: "Applied", appliedOn: daysFromNow(-28), nextStep: "Waiting", nextDate: "", nextTime: "", source: "Careers page", link: "", notes: "" }),
    app({ company: "Framer", role: "Product Designer", stage: "Offer", appliedOn: daysFromNow(-40), nextStep: "Decide by", nextDate: daysFromNow(5), nextTime: "", source: "Referral", link: "", notes: "Comp shared, waiting on Linear before deciding." }),
    app({ company: "Arc", role: "Interaction Designer", stage: "Rejected", appliedOn: daysFromNow(-42), nextStep: "", nextDate: "", nextTime: "", source: "Referral", link: "", notes: "" }),
  ];

  const byCompany = (name: string) =>
    applications.find((a) => a.company === name)?.id ?? "";

  const debriefs: Debrief[] = [
    {
      id: uid(),
      applicationId: byCompany("Vercel"),
      company: "Vercel",
      round: "Portfolio review",
      date: daysFromNow(-1),
      mood: "Strong",
      questions:
        "Walk me through the analytics redesign — what would you change now?\nHow do you work with opinionated engineers?",
      wentWell: "Great discussion around tradeoffs; the pacing felt natural.",
      improve: "Tighten the story for the analytics redesign.",
      createdAt: now - 1,
    },
    {
      id: uid(),
      applicationId: byCompany("Stripe"),
      company: "Stripe",
      round: "Recruiter screen",
      date: daysFromNow(-4),
      mood: "Good",
      questions:
        "Why fintech, and why now?\nTell me about a time you changed direction after receiving new information.",
      wentWell: "Clear alignment on role scope.",
      improve: "Prepare a sharper answer for why fintech now.",
      createdAt: now - 2,
    },
    {
      id: uid(),
      applicationId: byCompany("Arc"),
      company: "Arc",
      round: "Product challenge",
      date: daysFromNow(-22),
      mood: "Mixed",
      questions:
        "How do you know when a design is ready to ship?\nWalk me through a project where the constraints changed midstream.",
      wentWell: "Strong exploration and breadth of options.",
      improve: "Frame success metrics before jumping into UI.",
      createdAt: now - 3,
    },
  ];

  return { applications, debriefs, weeklyGoal: 10 };
}
