"use client";

/*
 * Christmas and New Year seasonal layer.
 *
 * Everything here renders only while festivePhase() reports a season (1 Dec –
 * 7 Jan, Colombo calendar) and only after the page has loaded in the browser,
 * so the static HTML, search metadata and prices are untouched. Decoration is
 * aria-hidden and ignores pointer input; the falling sparkles can be paused
 * from the footer and are hidden for visitors who ask for reduced motion.
 *
 * QA: add ?festive=christmas, ?festive=newyear or ?festive=off to any URL.
 */
import Link from "next/link";
import { useSyncExternalStore, type CSSProperties } from "react";
import { festiveGreeting, festiveNewYear, festivePhase, type FestivePhase } from "@/lib/festive-season";

const EFFECTS_KEY = "navigeto-festive-effects";
const CHANGE_EVENT = "navigeto-festive-change";

export type FestiveState = { phase: FestivePhase; newYear: number; greeting: string; effects: boolean };

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function clientSnapshot(): string {
  const now = new Date();
  const override = new URLSearchParams(window.location.search).get("festive");
  const phase = override === "christmas" || override === "newyear" ? override : override === "off" ? null : festivePhase(now);
  if (!phase) return "";
  let effects = "on";
  try { if (window.localStorage.getItem(EFFECTS_KEY) === "off") effects = "off"; } catch { /* private browsing */ }
  return `${phase}|${festiveNewYear(now)}|${effects}`;
}

const serverSnapshot = () => "";

export function useFestive(): FestiveState | null {
  const value = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  if (!value) return null;
  const [phase, year, effects] = value.split("|") as [FestivePhase, string, string];
  const newYear = Number(year);
  return { phase, newYear, greeting: festiveGreeting(phase, newYear), effects: effects === "on" };
}

function setEffects(on: boolean) {
  try { window.localStorage.setItem(EFFECTS_KEY, on ? "on" : "off"); } catch { /* private browsing */ }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** A fir garland with glass baubles and two sets of twinkling fairy lights, hung under the header. */
export function FestiveLights() {
  const festive = useFestive();
  if (!festive) return null;
  return <div className="festive-garland" aria-hidden="true"><i/><i/></div>;
}

// Fixed positions and timings keep the fall calm and identical on every visit.
// depth 0 = far (small, sharp, slow) … 2 = near (large, out of focus, faster).
const FLAKES: ReadonlyArray<readonly [left: number, depth: 0 | 1 | 2, seconds: number, delay: number, drift: number]> = [
  [3, 1, 21, -3, 22], [9, 0, 30, -14, -14], [15, 2, 15, -8, 34], [22, 0, 28, -19, 12],
  [28, 1, 23, -1, -24], [35, 0, 32, -11, 16], [41, 2, 16, -6, -38], [48, 1, 22, -16, 20],
  [54, 0, 29, -9, -12], [61, 1, 24, -21, 26], [67, 2, 14, -4, 30], [73, 0, 31, -13, -16],
  [79, 1, 20, -17, -22], [85, 0, 27, -24, 14], [91, 2, 17, -10, -32], [96, 1, 25, -5, 18],
  [12, 0, 33, -27, 10], [32, 1, 26, -22, -18], [58, 0, 34, -2, 12], [76, 1, 19, -12, 24],
  [45, 0, 28, -20, -10], [88, 0, 30, -7, 16], [19, 1, 22, -15, -20], [64, 2, 18, -18, 28],
];
const DEPTHS = [
  { size: [4, 6], blur: 0, opacity: 0.8 },
  { size: [8, 11], blur: 0.5, opacity: 0.9 },
  { size: [15, 21], blur: 2.4, opacity: 0.75 },
] as const;

/** Slow falling snow at three depths (Christmas) or tumbling foil confetti (New Year). Decorative only. */
export function FestiveFall() {
  const festive = useFestive();
  if (!festive || !festive.effects) return null;
  return <div className={`festive-fall festive-fall-${festive.phase}`} aria-hidden="true">
    {FLAKES.map(([left, depth, seconds, delay, drift], index) => {
      const { size, blur, opacity } = DEPTHS[depth];
      return <i key={index} style={{
        "--festive-left": `${left}%`, "--festive-size": `${size[index % 2]}px`, "--festive-time": `${seconds}s`,
        "--festive-delay": `${delay}s`, "--festive-drift": `${drift}px`,
        "--festive-blur": `${blur}px`, "--festive-opacity": opacity,
      } as CSSProperties}/>;
    })}
  </div>;
}

/** Homepage greeting card, shown under the search panel during the season. */
export function FestiveBand() {
  const festive = useFestive();
  if (!festive) return null;
  const christmas = festive.phase === "christmas";
  return <section className="shell festive-band" aria-label={festive.greeting}>
    {/* eslint-disable-next-line @next/next/no-img-element -- small decorative artwork, served as-is */}
    <img className="festive-sprig" src="/festive/sprig.webp" width={300} height={236} alt="" aria-hidden="true" loading="lazy" decoding="async"/>
    <div className="festive-band-copy">
      <p className="eyebrow">{christmas ? "Season’s greetings from Sri Lanka" : `Happy New Year ${festive.newYear}`}</p>
      {christmas
        ? <h2>Swap the snow <em>for sunshine.</em></h2>
        : <h2>A new year, <em>a new horizon.</em></h2>}
      <p>{christmas
        ? "Christmas on a warm beach, New Year’s Eve under tropical stars. Tell us your dates and we’ll shape a festive escape around you."
        : `Begin ${festive.newYear} somewhere worth remembering. Tell us where you’d like to wake up and we’ll shape the journey around you.`}</p>
    </div>
    <div className="festive-band-actions">
      <Link className="button button-gold" href="/custom-trip">{christmas ? "Plan a festive escape" : `Plan your ${festive.newYear} journey`} <span aria-hidden="true">↗</span></Link>
      <Link className="festive-band-link" href="/tours/sri-lanka">Browse Sri Lanka tours <span aria-hidden="true">→</span></Link>
    </div>
  </section>;
}

/** Footer control so visitors can stop the falling sparkles (kept on their device). */
export function FestiveEffectsToggle() {
  const festive = useFestive();
  if (!festive) return null;
  return <button type="button" className="festive-toggle" aria-pressed={festive.effects} onClick={() => setEffects(!festive.effects)}>
    {festive.effects ? "Pause festive effects" : "Play festive effects"}
  </button>;
}
