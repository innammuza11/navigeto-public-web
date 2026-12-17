import test from "node:test";
import assert from "node:assert/strict";
import { festiveGreeting, festiveNewYear, festivePhase } from "./festive-season.ts";

const at = (iso: string) => new Date(iso);

test("no decoration outside the season", () => {
  assert.equal(festivePhase(at("2026-11-30T12:00:00Z")), null);
  assert.equal(festivePhase(at("2027-01-08T00:00:00+05:30")), null);
  assert.equal(festivePhase(at("2027-06-15T09:00:00Z")), null);
});

test("Christmas runs 1–26 December on the Colombo calendar", () => {
  assert.equal(festivePhase(at("2026-12-01T00:00:00+05:30")), "christmas");
  assert.equal(festivePhase(at("2026-12-17T08:00:00Z")), "christmas");
  assert.equal(festivePhase(at("2026-12-26T23:59:00+05:30")), "christmas");
  // 30 Nov 20:00 UTC is already 1 Dec 01:30 in Colombo.
  assert.equal(festivePhase(at("2026-11-30T20:00:00Z")), "christmas");
});

test("New Year runs 27 December – 7 January", () => {
  assert.equal(festivePhase(at("2026-12-27T00:00:00+05:30")), "newyear");
  assert.equal(festivePhase(at("2027-01-01T00:00:00+05:30")), "newyear");
  assert.equal(festivePhase(at("2027-01-07T23:59:00+05:30")), "newyear");
});

test("greets the year being welcomed", () => {
  assert.equal(festiveNewYear(at("2026-12-17T08:00:00Z")), 2027);
  assert.equal(festiveNewYear(at("2027-01-03T08:00:00Z")), 2027);
  // 31 Dec 19:00 UTC is already 1 Jan in Colombo.
  assert.equal(festiveNewYear(at("2026-12-31T19:00:00Z")), 2027);
  assert.equal(festiveGreeting("christmas", 2027), "Merry Christmas & a Happy New Year 2027");
  assert.equal(festiveGreeting("newyear", 2027), "Happy New Year 2027");
});
