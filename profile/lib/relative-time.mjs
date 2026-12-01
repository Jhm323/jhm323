const DAY_MS = 24 * 60 * 60 * 1000;

function plural(count, unit) {
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

export function relativeTime(isoDate, now = new Date()) {
  const days = Math.floor((now.getTime() - new Date(isoDate).getTime()) / DAY_MS);
  if (Number.isNaN(days)) return "";
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return plural(days, "day");
  if (days < 60) return plural(Math.floor(days / 7), "week");
  return plural(Math.floor(days / 30), "month");
}
