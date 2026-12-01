import { test } from "node:test";
import assert from "node:assert/strict";
import { formatListening } from "../lib/now-playing.mjs";

const track = {
  name: "So What",
  artists: [{ name: "Miles Davis" }],
  external_urls: { spotify: "https://open.spotify.com/track/abc" },
};

test("labels a track that is playing", () => {
  assert.equal(
    formatListening({ track, isPlaying: true }),
    "🎧 **Now playing:** [So What](https://open.spotify.com/track/abc) by Miles Davis",
  );
});

test("labels the last played track", () => {
  assert.match(formatListening({ track, isPlaying: false }), /Last played/);
});

test("escapes markdown in track names", () => {
  const text = formatListening({ track: { ...track, name: "[Remix]", external_urls: {} }, isPlaying: true });
  assert.match(text, /\\\[Remix\\\] by Miles Davis/);
});

test("handles nothing playing", () => {
  assert.match(formatListening(null), /Nothing playing/);
});
