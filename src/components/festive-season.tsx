"use client";

/*
 * Christmas and New Year seasonal layer.
 *
 * The homepage pre-renders its current painting. Other routes initialise in
 * the browser so cached product pages can stay independent of the season.
 * QA: add ?festive=christmas, ?festive=newyear or ?festive=off to any URL.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { festiveGreeting, festiveNewYear, festivePhase, untilColomboMidnight, type FestivePhase } from "@/lib/festive-season";

const EFFECTS_KEY = "navigeto-festive-effects";
const CHANGE_EVENT = "navigeto-festive-change";
let temporaryPreference: string | null = null;

export type FestiveState = { phase: FestivePhase; newYear: number; greeting: string; effects: boolean };

function subscribe(onChange: () => void) {
  // Refresh an open tab at Colombo midnight, including on return from sleep.
  let timer: number;
  function schedule() {
    timer = window.setTimeout(refresh, untilColomboMidnight(Date.now()));
  }
  function refresh() {
    window.clearTimeout(timer);
    onChange();
    schedule();
  }
  schedule();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function clientSnapshot(): string {
  const now = new Date();
  const override = new URLSearchParams(window.location.search).get("festive");
  const phase = override === "christmas" || override === "newyear" ? override : override === "off" ? null : festivePhase(now);
  if (!phase) return "";
  let effects = temporaryPreference;
  try { effects ??= window.localStorage.getItem(EFFECTS_KEY); } catch { /* Storage is optional. */ }
  return `${phase}|${festiveNewYear(now)}|${effects === "off" ? "off" : "on"}`;
}

const FestiveContext = createContext<FestiveState | null>(null);

export function FestiveProvider({ children, initialDate }: { children: ReactNode; initialDate?: Date }) {
  const initialPhase = initialDate && festivePhase(initialDate);
  // Wait for the visitor's motion preference before starting any effects.
  const initial = initialPhase ? `${initialPhase}|${festiveNewYear(initialDate)}|off` : "";
  const value = useSyncExternalStore(subscribe, clientSnapshot, () => initial);
  const [phase, year, effects] = value.split("|") as [FestivePhase, string, string];
  const newYear = Number(year);
  const state = value ? { phase, newYear, greeting: festiveGreeting(phase, newYear), effects: effects === "on" } : null;
  return <FestiveContext.Provider value={state}>{children}</FestiveContext.Provider>;
}

export function useFestive() {
  return useContext(FestiveContext);
}

function setEffects(on: boolean) {
  const preference = on ? "on" : "off";
  try {
    window.localStorage.setItem(EFFECTS_KEY, preference);
    temporaryPreference = null;
  } catch {
    temporaryPreference = preference;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const BULBS = Array.from({ length: 28 }, (_, index) => index);

/** A string of fairy lights in the four brand colours, hung under the header. */
export function FestiveLights() {
  const festive = useFestive();
  if (!festive) return null;
  return <div className="festive-lights" data-paused={!festive.effects} aria-hidden="true">{BULBS.map((bulb) => <i key={bulb}/>)}</div>;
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
  const pathname = usePathname();
  // Keep moving particles away from booking, payment and document entry.
  if (!festive?.effects || /\/(booking|pay|apply|application)(\/|$)/.test(pathname)) return null;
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
  return <section className="shell festive-band" data-paused={!festive.effects} aria-label={festive.greeting}>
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
  return <button type="button" className="festive-toggle" onClick={() => setEffects(!festive.effects)}>
    {festive.effects ? "Pause festive effects" : "Play festive effects"}
  </button>;
}
