import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRhythmGrid, VOICES } from "../lib/rhythm-grid.mjs";
import { renderRhythmSvg } from "../lib/rhythm-svg.mjs";

const week = (counts) => ({
  contributionDays: counts.map((count, weekday) => ({ weekday, contributionCount: count })),
});

test("keeps the last N weeks and maps weekdays to voices", () => {
  const weeks = [week([9, 9, 9, 9, 9, 9, 9]), week([0, 8, 0, 0, 0, 0, 2]), week([1, 0, 0, 0, 0, 0, 0])];
  const grid = buildRhythmGrid(weeks, 2);
  assert.equal(grid.steps, 2);
  assert.equal(grid.total, 11);
  const kick = grid.rows[VOICES.findIndex((v) => v.label === "KICK")];
  assert.deepEqual(kick.map((c) => c.level), [4, 0]);
  const ride = grid.rows[VOICES.findIndex((v) => v.label === "RIDE")];
  assert.deepEqual(ride.map((c) => c.count), [0, 1]);
});

test("handles a week with missing days", () => {
  const grid = buildRhythmGrid([{ contributionDays: [{ weekday: 3, contributionCount: 2 }] }], 16);
  assert.equal(grid.steps, 1);
  assert.equal(grid.rows.flat().filter((c) => c.level > 0).length, 1);
});

test("renders a valid SVG with one pad per day and an animated playhead", () => {
  const weeks = Array.from({ length: 20 }, (_, i) => week([0, i % 3, 2, 0, 5, 1, 0]));
  const svg = renderRhythmSvg(buildRhythmGrid(weeks));
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.equal((svg.match(/fill="#2c2b31"/g) ?? []).length, 16 * 7);
  assert.match(svg, /<animate attributeName="x"/);
  assert.match(svg, /last 16 weeks/);
});

test("escapes the title", () => {
  const svg = renderRhythmSvg(buildRhythmGrid([week([1, 1, 1, 1, 1, 1, 1])]), { title: "a<b & c" });
  assert.match(svg, /a&lt;b &amp; c/);
});
