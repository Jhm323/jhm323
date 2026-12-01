import { test } from "node:test";
import assert from "node:assert/strict";
import { selectBuilds, formatBuilds } from "../lib/current-builds.mjs";

const repo = (name, pushed_at, extra = {}) => ({
  name, pushed_at, html_url: `https://github.com/Jhm323/${name}`, description: `${name} desc`, ...extra,
});

test("picks the most recently pushed public, non-fork repos", () => {
  const repos = [
    repo("old", "2026-01-01T00:00:00Z"),
    repo("Jhm323", "2026-12-01T00:00:00Z"),
    repo("forked", "2026-11-30T00:00:00Z", { fork: true }),
    repo("archived", "2026-11-29T00:00:00Z", { archived: true }),
    repo("newest", "2026-11-28T00:00:00Z"),
    repo("middle", "2026-06-01T00:00:00Z"),
    repo("skip-me", "2026-11-27T00:00:00Z"),
  ];
  const picked = selectBuilds(repos, { username: "jhm323", exclude: ["skip-me"], limit: 2 });
  assert.deepEqual(picked.map((r) => r.name), ["newest", "middle"]);
});

test("formats a linked list with escaped descriptions", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  const text = formatBuilds([repo("app", "2026-11-30T08:00:00Z", { description: "uses *stars* [x]" })], now);
  assert.equal(text, "- [app](https://github.com/Jhm323/app): uses \\*stars\\* \\[x\\] _(updated yesterday)_");
});

test("has a fallback when nothing is in progress", () => {
  assert.match(formatBuilds([]), /Nothing public/);
});
