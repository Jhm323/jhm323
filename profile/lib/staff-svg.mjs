import { VOICES } from "./rhythm-grid.mjs";
import { STAFF, staffLeft, notesLeft, stepX, positionY, staffSize } from "./staff-layout.mjs";
import { escapeXml } from "./svg.mjs";

const COLORS = { panel: "#1c1b1f", line: "#57534c", ink: "#f4f1ea", text: "#bdb8ad", muted: "#6f6a62" };
// One color per bar, like the step groups on a drum machine.
const BAR_COLORS = ["#e4572e", "#f3a712", "#f2dc8c", "#f4f1ea"];
const LEVEL_OPACITY = [0, 0.45, 0.7, 0.88, 1];
const SECONDS_PER_STEP = 0.25;

const staffRight = (steps) => notesLeft() + steps * STAFF.step;
const hline = (x1, x2, y, className) => `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" class="${className}"/>`;

function staffLines(steps) {
  return STAFF.linePositions.map((p) => hline(staffLeft(), staffRight(steps), positionY(p), "staff")).join("");
}

function ledgerLines(steps) {
  return STAFF.ledgerPositions.map((p) => hline(notesLeft(), staffRight(steps), positionY(p), "ledger")).join("");
}

function barLines(steps) {
  const top = positionY(8);
  const bottom = positionY(0);
  const xs = [];
  for (let step = STAFF.beatsPerBar; step < steps; step += STAFF.beatsPerBar) xs.push(notesLeft() + step * STAFF.step);
  const inner = xs.map((x) => `<line x1="${x}" x2="${x}" y1="${top}" y2="${bottom}" class="bar"/>`);
  const end = staffRight(steps);
  inner.push(`<line x1="${end - 5}" x2="${end - 5}" y1="${top}" y2="${bottom}" class="bar"/>`);
  inner.push(`<rect x="${end - 3}" y="${top}" width="3" height="${bottom - top}" fill="${COLORS.line}"/>`);
  return inner.join("");
}

function clefAndTime() {
  const x = staffLeft() + 10;
  const top = positionY(6);
  const height = positionY(2) - top;
  const clef = `<rect x="${x}" y="${top}" width="4" height="${height}" fill="${COLORS.ink}"/><rect x="${x + 9}" y="${top}" width="4" height="${height}" fill="${COLORS.ink}"/>`;
  const timeX = x + 34;
  const time = `<text x="${timeX}" y="${positionY(4) - 2}" class="time" text-anchor="middle">4</text><text x="${timeX}" y="${positionY(0) - 2}" class="time" text-anchor="middle">4</text>`;
  return clef + time;
}

function voiceLabels() {
  return VOICES.map((voice) =>
    `<text x="${STAFF.margin}" y="${positionY(voice.position) + 4 + (voice.labelNudge ?? 0)}" class="label">${escapeXml(voice.label)}</text>`,
  ).join("");
}

function notehead(voice, x, y, color, opacity) {
  if (voice.head === "x") {
    const r = 4.5;
    return `<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x - r} ${y + r}L${x + r} ${y - r}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  return `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.6" transform="rotate(-20 ${x} ${y})" fill="${color}" fill-opacity="${opacity}"/>`;
}

// A simple quarter-rest squiggle centered on the middle line.
function quarterRest(x) {
  const y = positionY(4);
  return `<path d="M${x - 2} ${y - 12}L${x + 3} ${y - 5}L${x - 2} ${y + 1}L${x + 3} ${y + 7}C${x - 3} ${y + 5} ${x - 3} ${y + 11} ${x + 1} ${y + 13}" class="rest"/>`;
}

function columnNotes(grid, step) {
  return VOICES.map((voice, row) => ({ voice, cell: grid.rows[row][step] })).filter(({ cell }) => cell.level > 0);
}

function renderColumn(grid, step) {
  const notes = columnNotes(grid, step);
  if (notes.length === 0) return quarterRest(stepX(step));
  const x = stepX(step);
  const color = BAR_COLORS[Math.floor(step / STAFF.beatsPerBar) % BAR_COLORS.length];
  const ys = notes.map(({ voice }) => positionY(voice.position));
  const stemX = x + 6;
  const stem = `<line x1="${stemX}" x2="${stemX}" y1="${Math.max(...ys)}" y2="${Math.min(...ys) - 30}" stroke="${color}" stroke-width="1.6"/>`;
  const heads = notes.map(({ voice, cell }) => {
    const y = positionY(voice.position);
    const title = `<title>${escapeXml(voice.label)}: ${cell.count} contributions</title>`;
    return `<g>${title}${notehead(voice, x, y, color, LEVEL_OPACITY[cell.level])}</g>`;
  });
  return stem + heads.join("");
}

function beatNumbers(steps) {
  return Array.from({ length: steps }, (_, step) =>
    `<text x="${stepX(step)}" y="${STAFF.top - 30}" class="step" text-anchor="middle">${step + 1}</text>`,
  ).join("");
}

function playhead(steps) {
  const xs = Array.from({ length: steps }, (_, step) => notesLeft() + step * STAFF.step).join(";");
  const y = STAFF.top - 22;
  const height = positionY(0) + 12 - y;
  return `<rect y="${y}" width="${STAFF.step}" height="${height}" rx="6" fill="#ffffff" fill-opacity="0.08">` +
    `<animate attributeName="x" values="${xs}" dur="${steps * SECONDS_PER_STEP}s" calcMode="discrete" repeatCount="indefinite"/></rect>`;
}

export function renderStaffSvg(grid, { title = "COMMIT RHYTHM" } = {}) {
  const { width, height } = staffSize(grid.steps);
  const caption = `last ${grid.steps} weeks · 1 beat = 1 week · ${grid.total} contributions`;
  const columns = Array.from({ length: grid.steps }, (_, step) => renderColumn(grid, step)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="rhythm-title rhythm-desc">
<title id="rhythm-title">${escapeXml(title)}</title>
<desc id="rhythm-desc">GitHub contributions written as a drum part on a percussion staff: ${escapeXml(caption)}.</desc>
<style>text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${COLORS.text}}.title{font-size:15px;font-weight:700;letter-spacing:3px}.label{font-size:11px}.step{font-size:10px;fill:${COLORS.muted}}.caption{font-size:11px;fill:${COLORS.muted}}.time{font-size:20px;font-weight:700;fill:${COLORS.ink}}.rest{fill:none;stroke:${COLORS.muted};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.staff{stroke:${COLORS.line};stroke-width:1.2}.ledger{stroke:${COLORS.line};stroke-width:1;stroke-dasharray:3 5}.bar{stroke:${COLORS.line};stroke-width:1.2}</style>
<rect width="${width}" height="${height}" rx="14" fill="${COLORS.panel}"/>
<text x="${STAFF.margin}" y="30" class="title">${escapeXml(title)}</text>
${beatNumbers(grid.steps)}${playhead(grid.steps)}${ledgerLines(grid.steps)}${staffLines(grid.steps)}${barLines(grid.steps)}${clefAndTime()}${voiceLabels()}${columns}
<text x="${STAFF.margin}" y="${height - 16}" class="caption">${escapeXml(caption)}</text>
</svg>
`;
}
