import {
  daysFromNow,
  interviewRate,
  MOOD_SCORE,
  sortDebriefs,
  sourceBreakdown,
  STAGE_PLURAL,
  stageAdvancement,
} from "../lib";
import type { ProfileData } from "../types";

interface Props {
  data: ProfileData;
  onAdd: () => void;
}

export default function InsightsView({ data, onAdd }: Props) {
  const cutoff = daysFromNow(-90);
  const apps = data.applications.filter((a) => !a.appliedOn || a.appliedOn >= cutoff);

  if (data.applications.length === 0) {
    return (
      <section className="insights-view">
        <div className="insight-hero">
          <span className="section-kicker">INSIGHTS</span>
          <h2>No signals yet.</h2>
          <p>Track a few applications and write debriefs as you interview — patterns show up faster than you would think.</p>
          <button className="secondary-button" onClick={onAdd}>Add your first application →</button>
        </div>
      </section>
    );
  }

  const rate = interviewRate(apps);
  const sources = sourceBreakdown(apps);
  const best = sources.find((s) => s.advanced > 0) ?? null;

  const referral = sources.find((s) => s.source === "Referral");
  const rest = sources.filter((s) => s.source !== "Referral");
  const restTotal = rest.reduce((n, s) => n + s.total, 0);
  const restAdvanced = rest.reduce((n, s) => n + s.advanced, 0);
  const referralConv = referral && referral.total > 0 ? referral.advanced / referral.total : 0;
  const restConv = restTotal > 0 ? restAdvanced / restTotal : 0;
  const multiplier = referralConv > 0 && restConv > 0 ? referralConv / restConv : 0;
  const referralsLead = multiplier >= 1.2;

  const funnel = stageAdvancement(apps).filter((s) => s.reached >= 2);
  const strongest = funnel.length > 0 ? funnel.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;

  const recentMoods = sortDebriefs(data.debriefs).slice(0, 5).reverse();
  const avgMood =
    recentMoods.length > 0
      ? recentMoods.reduce((n, d) => n + MOOD_SCORE[d.mood], 0) / recentMoods.length
      : 0;
  const moodLabel = avgMood >= 3.2 ? "trending strong" : avgMood >= 2.4 ? "holding steady" : "due for a win";

  return (
    <section className="insights-view">
      <div className="insight-hero">
        <span className="section-kicker">LAST 90 DAYS</span>
        {referralsLead ? (
          <>
            <h2>Your strongest leads come from people.</h2>
            <p>
              Referrals convert to interviews {multiplier.toFixed(1)}× more often than your other sources.
              That is where your next hour is best spent.
            </p>
          </>
        ) : (
          <>
            <h2>Your pipeline at a glance.</h2>
            <p>
              {rate.applied === 0
                ? "Nothing submitted in the last 90 days yet — the first few applications will start the signal."
                : `${rate.interviews} of your ${rate.applied} recent application${rate.applied === 1 ? "" : "s"} reached an interview. Keep the top of the funnel moving and the numbers below will sharpen.`}
            </p>
          </>
        )}
        <span className="hero-number" aria-hidden="true">{best ? `${best.pct}%` : `${rate.pct}%`}</span>
      </div>
      <div className="insight-grid">
        <article>
          <span>Best source</span>
          {best ? (
            <>
              <strong>{best.source}</strong>
              <div className="big-number">{best.pct}%</div>
              <p>interview conversion ({best.advanced} of {best.total})</p>
            </>
          ) : (
            <>
              <strong>Not enough data yet</strong>
              <div className="big-number">—</div>
              <p>Conversion by source appears once applications advance.</p>
            </>
          )}
        </article>
        <article>
          <span>Strongest stage</span>
          {strongest ? (
            <>
              <strong>{STAGE_PLURAL[strongest.stage] ?? strongest.stage}</strong>
              <div className="big-number">{strongest.pct}%</div>
              <p>advance to the next round</p>
            </>
          ) : (
            <>
              <strong>Not enough data yet</strong>
              <div className="big-number">—</div>
              <p>Stage conversion needs a few applications per stage.</p>
            </>
          )}
        </article>
        <article>
          <span>Debrief momentum</span>
          {recentMoods.length > 0 ? (
            <>
              <strong>Recent rounds {moodLabel}</strong>
              <div className="signal-bars" aria-hidden="true">
                {recentMoods.map((d, i) => (
                  <i
                    key={d.id}
                    className={i === recentMoods.length - 1 ? "strong" : ""}
                    style={{ height: `${(MOOD_SCORE[d.mood] / 4) * 100}%` }}
                  />
                ))}
              </div>
              <p>How your last {recentMoods.length === 1 ? "debrief" : `${recentMoods.length} debriefs`} felt</p>
            </>
          ) : (
            <>
              <strong>No debriefs yet</strong>
              <div className="big-number">—</div>
              <p>Write debriefs after interviews to see your momentum.</p>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
