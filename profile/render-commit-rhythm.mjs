import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fetchContributionWeeks } from "./lib/github-api.mjs";
import { buildRhythmGrid } from "./lib/rhythm-grid.mjs";
import { renderRhythmSvg } from "./lib/rhythm-svg.mjs";

const USERNAME = process.env.PROFILE_USERNAME ?? "Jhm323";
const OUTPUT = process.env.RHYTHM_OUTPUT ?? "assets/profile/commit-rhythm.svg";

async function main() {
  const weeks = await fetchContributionWeeks(USERNAME, process.env.GITHUB_TOKEN);
  const svg = renderRhythmSvg(buildRhythmGrid(weeks));
  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, svg);
  console.log(`Wrote ${OUTPUT}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
