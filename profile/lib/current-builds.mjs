import { escapeMarkdown } from "./markdown.mjs";
import { relativeTime } from "./relative-time.mjs";

export function selectBuilds(repos, { username, exclude = [], limit = 3 }) {
  const skipped = new Set([username, ...exclude].map((name) => name.toLowerCase()));
  return repos
    .filter((repo) => !repo.fork && !repo.archived && !repo.private)
    .filter((repo) => !skipped.has(repo.name.toLowerCase()))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, limit);
}

function formatBuild(repo, now) {
  const description = repo.description ? `: ${escapeMarkdown(repo.description)}` : "";
  const updated = relativeTime(repo.pushed_at, now);
  return `- [${escapeMarkdown(repo.name)}](${repo.html_url})${description} _(updated ${updated})_`;
}

export function formatBuilds(repos, now = new Date()) {
  if (repos.length === 0) return "_Nothing public in progress right now._";
  return repos.map((repo) => formatBuild(repo, now)).join("\n");
}
