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

const BULBS = Array.from({ length: 28 }, (_, index) => index);

/** A string of fairy lights in the four brand colours, hung under the header. */
export function FestiveLights() {
  const festive = useFestive();
  if (!festive) return null;
  return <div className="festive-lights" aria-hidden="true">{BULBS.map((bulb) => <i key={bulb}/>)}</div>;
}

// Fixed positions and timings keep the fall calm and identical on every visit.
const FLAKES: ReadonlyArray<readonly [left: number, size: number, seconds: number, delay: number, drift: number]> = [
  [4, 7, 19, -3, 18], [11, 10, 26, -14, -22], [19, 6, 17, -8, 14], [27, 9, 23, -19, -12],
  [35, 7, 21, -1, 20], [43, 11, 28, -11, -18], [51, 6, 18, -6, 12], [59, 9, 24, -16, -20],
  [67, 7, 20, -9, 16], [75, 10, 27, -21, -14], [83, 6, 18, -4, 22], [90, 9, 22, -13, -16],
  [96, 7, 25, -17, 10], [47, 8, 30, -24, -10],
];

/** Slow falling snow (Christmas) or confetti sparkles (New Year). Decorative only. */
export function FestiveFall() {
  const festive = useFestive();
  if (!festive || !festive.effects) return null;
  return <div className={`festive-fall festive-fall-${festive.phase}`} aria-hidden="true">
    {FLAKES.map(([left, size, seconds, delay, drift], index) => <i key={index} style={{
      "--festive-left": `${left}%`, "--festive-size": `${size}px`, "--festive-time": `${seconds}s`,
      "--festive-delay": `${delay}s`, "--festive-drift": `${drift}px`,
    } as CSSProperties}/>)}
  </div>;
}

function Baubles() {
  return <svg className="festive-baubles" viewBox="0 0 150 132" width="150" height="132" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".45">
      <path d="M30 0v46M78 0v74M124 0v32"/>
    </g>
    <g>
      <rect x="25" y="44" width="10" height="7" rx="2" fill="var(--brand-navy)" opacity=".55"/>
      <circle cx="30" cy="68" r="19" fill="var(--brand-blue)"/>
      <path d="M19 61a14 14 0 0 1 12-8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".6"/>
      <rect x="73" y="72" width="10" height="7" rx="2" fill="var(--brand-navy)" opacity=".55"/>
      <circle cx="78" cy="101" r="24" fill="var(--brand-red)"/>
      <path d="M64 92a18 18 0 0 1 15-10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".6"/>
      <rect x="119" y="30" width="10" height="7" rx="2" fill="var(--brand-navy)" opacity=".55"/>
      <circle cx="124" cy="52" r="16" fill="var(--brand-yellow)"/>
      <path d="M115 46a12 12 0 0 1 10-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".7"/>
    </g>
  </svg>;
}

/** Homepage greeting card, shown under the search panel during the season. */
export function FestiveBand() {
  const festive = useFestive();
  if (!festive) return null;
  const christmas = festive.phase === "christmas";
  return <section className="shell festive-band" aria-label={festive.greeting}>
    <Baubles/>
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
