// Rows run Monday to Sunday; GitHub numbers weekdays Sunday = 0.
export const VOICES = [
  { weekday: 1, label: "KICK" },
  { weekday: 2, label: "SNARE" },
  { weekday: 3, label: "CL HAT" },
  { weekday: 4, label: "OP HAT" },
  { weekday: 5, label: "CLAP" },
  { weekday: 6, label: "TOM" },
  { weekday: 0, label: "RIDE" },
];

export const VELOCITY_LEVELS = 4;

function velocity(count, max) {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(VELOCITY_LEVELS, Math.ceil((count / max) * VELOCITY_LEVELS));
}

function countsByWeekday(week) {
  const counts = new Map();
  for (const day of week.contributionDays ?? []) counts.set(day.weekday, day.contributionCount);
  return counts;
}

export function buildRhythmGrid(weeks, steps = 16) {
  const recent = weeks.slice(-steps).map(countsByWeekday);
  const max = Math.max(0, ...recent.flatMap((counts) => [...counts.values()]));
  const rows = VOICES.map((voice) =>
    recent.map((counts) => {
      const count = counts.get(voice.weekday) ?? 0;
      return { count, level: velocity(count, max) };
    }),
  );
  const total = recent.reduce((sum, counts) => sum + [...counts.values()].reduce((a, b) => a + b, 0), 0);
  return { rows, steps: recent.length, total };
}
