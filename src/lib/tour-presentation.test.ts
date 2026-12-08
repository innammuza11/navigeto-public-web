import assert from "node:assert/strict";
import test from "node:test";
import { tourDisplayName, tourDurationLabel } from "./tour-presentation.ts";
import { TOUR_NAMES } from "./tour-names.ts";

test("published package names are short and distinct across both collections", () => {
  const names = Object.values(TOUR_NAMES);
  assert.equal(names.length, 163);
  assert.equal(new Set(names.map(name => name.toLowerCase())).size, names.length);
  for (const name of names) {
    assert.ok(name.length > 0 && name.length <= 32, name);
    assert.ok(!/[|…]/.test(name), name);
  }
});

test("reviewed route names belong to the correct packages regardless of API ordering", () => {
  assert.equal(tourDisplayName({id:"1422a290-a71b-4e5b-bbc6-968b293f0770",title:"Tea Country & Southern Shores",destinations:["Nuwara Eliya","Bentota"]}), "Tea & Tide");
  assert.equal(tourDisplayName({id:"98f3daad-032e-4d57-a541-a5672a00ed20",title:"Explore Sri Lanka"}), "Island Introduction");
  assert.equal(tourDisplayName({id:"cb88281a-9ee0-4e87-856d-825a3ed38b3d",title:"Singapore City, Sentosa & Free Days"}), "Singapore Slow Days");
});

test("names stay tied to package identity when titles or list order change", () => {
  const entries = Object.entries(TOUR_NAMES);
  for (const [id, expected] of entries.reverse()) {
    const tour = Object.freeze({ id, title: "Updated supplier title | 04 NIGHTS", destinations: ["Unchanged route"] });
    assert.equal(tourDisplayName(tour), expected);
    assert.equal(tour.title, "Updated supplier title | 04 NIGHTS");
  }
  assert.equal(tourDisplayName({id:"new-package",title:"New Island Journey | Supplier"}), "New Island Journey");
  assert.equal(tourDisplayName({id:"toString",title:"New Island Journey"}), "New Island Journey");
});

test("separates supplier codes and route suffixes from public names", () => {
  assert.equal(tourDisplayName({title:"Tea Trails & Southern Shores — Bentota, Ella to Colombo | 05 NIGHTS 06 DAYS | 01 BEN"}), "Tea Trails & Southern Shores");
  assert.equal(tourDisplayName({title:"Romantic Highlands & Coast | 08 NIGHTS 09 DAYS | 02 NEG"}), "Romantic Highlands & Coast");
});
test("keeps long thematic names concise without modifying source identity", () => {
  const tour = {title:"Kandyan Heritage, Tea Country, Wildlife Safari & Southern Shores — 8-Day Kandy Leisure | 07 NIGHTS 08 DAYS"};
  const original = tour.title;
  assert.equal(tourDisplayName(tour), "Kandyan Heritage & Tea Country & Wildlife Safari");
  assert.equal(tour.title, original);
});
test("preserves short names, hyphenated names and non-English text", () => {
  for (const title of ["Explore Sri Lanka", "Self-guided Sri Lanka", "日本の旅"]) assert.equal(tourDisplayName({title}), title);
  assert.equal(tourDisplayName({title:"   Tea   Country  "}), "Tea Country");
  assert.equal(tourDisplayName({title:""}), "Private journey");
});
test("bounds names without phrase delimiters and without breaking surrogate pairs", () => {
  for (const title of ["An exceptionally long private journey through the many beautiful places of Sri Lanka", "🌴".repeat(100)]) {
    const result = tourDisplayName({title});
    assert.ok(Array.from(result).length <= 56);
    assert.ok(result.endsWith("…"));
  }
});
test("formats valid durations without inventing nights", () => {
  assert.equal(tourDurationLabel(8,7), "8 days · 7 nights");
  assert.equal(tourDurationLabel(1,0), "1 day · 0 nights");
  assert.equal(tourDurationLabel(6), "6 days");
  assert.equal(tourDurationLabel(undefined), "Flexible duration");
  assert.equal(tourDurationLabel(-1,NaN), "Flexible duration");
});

test("public summaries fall back for operational copy without changing source data", async () => {
  const { customerTourSummary } = await import("./tour-presentation.ts");
  assert.equal(customerTourSummary("  Explore   Kandy and the coast.  "), "Explore Kandy and the coast.");
  for (const text of ["A journey. Preserved for staff review.", "Supplier-priced Singapore package", "Neskop B2B package", "Extended using extra-night rates."]) {
    assert.equal(customerTourSummary(text), "");
  }
  assert.equal(customerTourSummary(undefined), "");
});

test("journey search matches all terms across display name, route and country", async () => {
  const { matchesTourQuery } = await import("./tour-presentation.ts");
  const tour = { title: "Tea & Coast", country: "Sri Lanka", destinations: ["Ella", "Mirissa"], tags: ["Beach"] };
  assert.equal(matchesTourQuery(tour, "  ELLA beach "), true);
  assert.equal(matchesTourQuery(tour, "Sri Lanka"), true);
  assert.equal(matchesTourQuery(tour, "Ella Singapore"), false);
  assert.equal(matchesTourQuery(tour, "   "), true);
});

test("tour SEO titles are clean and short; descriptions never leak internal wording", async () => {
  const { tourSeoTitle, tourSeoDescription } = await import("./tour-presentation.ts");
  const tour = { title: "Tea Trails & Southern Shores — Kandy, Nuwara Eliya to Bentota — 10-Day Explorer | 09 NIGHTS 10 DAYS | 02 KAN | 01 NUW", duration_days: 10, country: "Sri Lanka", destinations: ["Kandy", "Ella"] };
  const title = tourSeoTitle(tour);
  assert.equal(title, "Tea Trails & Southern Shores: 10-Day Sri Lanka Tour | Navigeto Travels".length <= 65 ? "Tea Trails & Southern Shores: 10-Day Sri Lanka Tour | Navigeto Travels" : "Tea Trails & Southern Shores | Navigeto Travels");
  assert.ok(title.length <= 72);
  assert.doesNotMatch(title, /NIGHTS|KAN\b|\|.*\|.*\|/);
  assert.match(tourSeoDescription({ ...tour, summary: "Supplier-priced B2B package for staff review." }), /^Tea Trails & Southern Shores: a 10-day private Sri Lanka tour through Kandy, Ella\./);
  const long = tourSeoDescription({ ...tour, summary: "Discover Kandy, Nuwara Eliya, Ella and the south coast on a relaxed private journey with tea estates, train rides, wildlife safaris and beach days, all planned around you by local experts." });
  assert.ok(long.length <= 158 && long.endsWith("…"));
});
