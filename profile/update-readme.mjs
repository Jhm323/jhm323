import { readFile, writeFile } from "node:fs/promises";
import { fetchRecentRepos } from "./lib/github-api.mjs";
import { selectBuilds, formatBuilds } from "./lib/current-builds.mjs";
import { getAccessToken, fetchListening } from "./lib/spotify-api.mjs";
import { formatListening } from "./lib/now-playing.mjs";
import { replaceSection } from "./lib/markers.mjs";

const README = process.env.README_PATH ?? "README.md";
const USERNAME = process.env.PROFILE_USERNAME ?? "Jhm323";
// Repos that shouldn't appear under "Currently building".
const EXCLUDED_REPOS = [];

async function buildsSection() {
  const repos = await fetchRecentRepos(USERNAME, process.env.GITHUB_TOKEN);
  return formatBuilds(selectBuilds(repos, { username: USERNAME, exclude: EXCLUDED_REPOS }));
}

function spotifyCredentials() {
  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = process.env;
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) return null;
  return { clientId: SPOTIFY_CLIENT_ID, clientSecret: SPOTIFY_CLIENT_SECRET, refreshToken: SPOTIFY_REFRESH_TOKEN };
}

async function musicSection() {
  const credentials = spotifyCredentials();
  if (!credentials) return null;
  const accessToken = await getAccessToken(credentials);
  return formatListening(await fetchListening(accessToken));
}

async function main() {
  let readme = await readFile(README, "utf8");
  readme = replaceSection(readme, "building", await buildsSection());

  const music = await musicSection().catch((error) => {
    console.warn(`Skipping Spotify: ${error.message}`);
    return null;
  });
  if (music) readme = replaceSection(readme, "music", music);
  else console.log("Spotify not configured or unavailable; music section left as is.");

  await writeFile(README, readme);
  console.log(`Updated ${README}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
