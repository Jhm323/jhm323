import { test } from "node:test";
import assert from "node:assert/strict";
import { relativeTime } from "../lib/relative-time.mjs";

const now = new Date("2026-12-01T12:00:00Z");

test("describes recent and older dates", () => {
  assert.equal(relativeTime("2026-12-01T08:00:00Z", now), "today");
  assert.equal(relativeTime("2026-11-30T08:00:00Z", now), "yesterday");
  assert.equal(relativeTime("2026-11-26T12:00:00Z", now), "5 days ago");
  assert.equal(relativeTime("2026-11-10T12:00:00Z", now), "3 weeks ago");
  assert.equal(relativeTime("2026-08-01T12:00:00Z", now), "4 months ago");
});

test("returns an empty string for invalid dates", () => {
  assert.equal(relativeTime("not a date", now), "");
});
