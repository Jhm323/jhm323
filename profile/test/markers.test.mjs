import { test } from "node:test";
import assert from "node:assert/strict";
import { replaceSection } from "../lib/markers.mjs";

test("replaces only the content between markers", () => {
  const readme = "intro\n<!-- music:start -->\nold\n<!-- music:end -->\noutro";
  const result = replaceSection(readme, "music", "new");
  assert.equal(result, "intro\n<!-- music:start -->\nnew\n<!-- music:end -->\noutro");
});

test("keeps $ patterns in content literal", () => {
  const readme = "<!-- music:start --><!-- music:end -->";
  assert.match(replaceSection(readme, "music", "costs $1 and $&"), /costs \$1 and \$&/);
});

test("throws when markers are missing", () => {
  assert.throws(() => replaceSection("no markers", "music", "x"), /missing the "music"/);
});
