import { escapeMarkdown } from "./markdown.mjs";

function artistNames(track) {
  return (track.artists ?? []).map((artist) => escapeMarkdown(artist.name)).join(", ");
}

export function formatListening(listening) {
  if (!listening?.track) return "🎧 _Nothing playing right now._";
  const { track, isPlaying } = listening;
  const label = isPlaying ? "Now playing" : "Last played";
  const url = track.external_urls?.spotify;
  const title = escapeMarkdown(track.name);
  const linkedTitle = url ? `[${title}](${url})` : title;
  const artists = artistNames(track);
  return `🎧 **${label}:** ${linkedTitle}${artists ? ` by ${artists}` : ""}`;
}
