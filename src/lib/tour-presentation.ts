import { TOUR_NAMES } from "./tour-names.ts";

type TourName = { id?: string; title: string; destinations?: string[] };

/** Display-only: never change the source title, slug, booking payload or SEO identity. */
export function tourDisplayName(tour: TourName): string {
  if (tour.id && Object.hasOwn(TOUR_NAMES, tour.id)) return TOUR_NAMES[tour.id];
  const primary = tour.title.split("|")[0].split(/\s+[—–]\s+/)[0].replace(/\s+/g, " ").trim();
  const name = primary || "Private journey";
  if (name.length <= 56) return name;
  // Keep complete thematic phrases, rather than slicing in the middle of a word.
  const phrases = name.split(/,\s*|\s+&\s+/).filter(Boolean);
  if (phrases.length > 1) {
    let compact = phrases[0];
    for (const phrase of phrases.slice(1)) {
      if (`${compact} & ${phrase}`.length > 56) break;
      compact += ` & ${phrase}`;
    }
    if (compact.length <= 56) return compact;
  }
  const prefix = Array.from(name).slice(0, 53).join("");
  const boundary = prefix.lastIndexOf(" ");
  return `${boundary > 24 ? prefix.slice(0, boundary) : prefix}…`;
}

export function tourDurationLabel(days?: number, nights?: number): string {
  const parts: string[] = [];
  if (Number.isInteger(days) && days! > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (Number.isInteger(nights) && nights! >= 0) parts.push(`${nights} ${nights === 1 ? "night" : "nights"}`);
  return parts.join(" · ") || "Flexible duration";
}

/** Leave operational source copy out of the public display; callers use route facts as a fallback. */
export function customerTourSummary(summary?: string | null): string {
  const text = summary?.replace(/\s+/g, " ").trim() || "";
  if (/supplier[- ]priced|\bB2B\b|staff review|approved.*tariff|extra-night rates/i.test(text)) return "";
  return text;
}

export function matchesTourQuery(tour: TourName & { country?: string | null; tags?: string[] }, query: string): boolean {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const text = [tourDisplayName(tour), tour.title, tour.country, ...(tour.destinations || []), ...(tour.tags || [])].join(" ").toLocaleLowerCase();
  return terms.every(term => text.includes(term));
}

type TourSeo = TourName & { summary?: string | null; country?: string | null; duration_days?: number };

/** Search-result title: the same clean name the page heading shows, plus length and place,
 *  kept under ~65 characters. The full package title stays in structured data. */
export function tourSeoTitle(tour: TourSeo): string {
  const name = tourDisplayName(tour);
  const brand = " | Navigeto Travels";
  const days = Number.isInteger(tour.duration_days) && tour.duration_days! > 0 ? tour.duration_days : null;
  const detailed = days ? `${name}: ${days}-Day ${tour.country?.trim() || "Sri Lanka"} Tour${brand}` : "";
  if (detailed && detailed.length <= 65) return detailed;
  return `${name}${brand}`;
}

/** Search-result description: the customer-safe summary (internal wording removed), trimmed to a
 *  sentence-friendly ~155 characters, or a plain fallback built from public tour facts. */
export function tourSeoDescription(tour: TourSeo): string {
  const summary = customerTourSummary(tour.summary);
  if (summary) {
    if (summary.length <= 158) return summary;
    const cut = summary.slice(0, 155);
    const boundary = cut.lastIndexOf(" ");
    return `${(boundary > 100 ? cut.slice(0, boundary) : cut).replace(/[\s,;:.–—-]+$/, "")}…`;
  }
  const days = Number.isInteger(tour.duration_days) && tour.duration_days! > 0 ? `${tour.duration_days}-day ` : "";
  const places = (tour.destinations || []).slice(0, 4).join(", ");
  return `${tourDisplayName(tour)}: a ${days}private ${tour.country?.trim() || "Sri Lanka"} tour${places ? ` through ${places}` : ""}. Personalise the hotels, pace and experiences with Navigeto.`;
}
