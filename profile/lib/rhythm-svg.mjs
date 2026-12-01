import { VOICES } from "./rhythm-grid.mjs";
import { escapeXml } from "./svg.mjs";

const LAYOUT = { margin: 24, labelWidth: 72, pad: 30, gap: 8, header: 64, footer: 36 };
// Drum-machine style: every group of four steps gets its own color.
const GROUP_COLORS = ["#e4572e", "#f3a712", "#f2dc8c", "#f4f1ea"];
const PANEL = { body: "#1c1b1f", pad: "#2c2b31", text: "#bdb8ad", muted: "#6f6a62" };
const LEVEL_OPACITY = [0, 0.35, 0.6, 0.82, 1];
const SECONDS_PER_STEP = 0.25;

const stepX = (step) => LAYOUT.margin + LAYOUT.labelWidth + step * (LAYOUT.pad + LAYOUT.gap);
const rowY = (row) => LAYOUT.header + row * (LAYOUT.pad + LAYOUT.gap);

function size(steps) {
  const width = stepX(steps) - LAYOUT.gap + LAYOUT.margin;
  const height = rowY(VOICES.length) - LAYOUT.gap + LAYOUT.footer;
  return { width, height };
}

function padRect(step, row, cell) {
  const x = stepX(step);
  const y = rowY(row);
  const base = `<rect x="${x}" y="${y}" width="${LAYOUT.pad}" height="${LAYOUT.pad}" rx="5" fill="${PANEL.pad}"/>`;
  if (cell.level === 0) return base;
  const color = GROUP_COLORS[Math.floor(step / 4) % GROUP_COLORS.length];
  const lit = `<rect x="${x}" y="${y}" width="${LAYOUT.pad}" height="${LAYOUT.pad}" rx="5" fill="${color}" fill-opacity="${LEVEL_OPACITY[cell.level]}"><title>${cell.count} contributions</title></rect>`;
  return base + lit;
}

function voiceLabels() {
  return VOICES.map((voice, row) => {
    const y = rowY(row) + LAYOUT.pad / 2 + 4;
    return `<text x="${LAYOUT.margin}" y="${y}" class="label">${escapeXml(voice.label)}</text>`;
  }).join("");
}

function stepNumbers(steps) {
  return Array.from({ length: steps }, (_, step) => {
    const x = stepX(step) + LAYOUT.pad / 2;
    return `<text x="${x}" y="${LAYOUT.header - 10}" class="step" text-anchor="middle">${step + 1}</text>`;
  }).join("");
}

function playhead(steps) {
  const xs = Array.from({ length: steps }, (_, step) => stepX(step) - LAYOUT.gap / 2).join(";");
  const y = LAYOUT.header - 4;
  const h = rowY(VOICES.length) - LAYOUT.gap - y + 4;
  return `<rect y="${y}" width="${LAYOUT.pad + LAYOUT.gap}" height="${h}" rx="6" fill="#ffffff" fill-opacity="0.12">` +
    `<animate attributeName="x" values="${xs}" dur="${steps * SECONDS_PER_STEP}s" calcMode="discrete" repeatCount="indefinite"/></rect>`;
}

export function renderRhythmSvg(grid, { title = "COMMIT RHYTHM" } = {}) {
  const { width, height } = size(grid.steps);
  const pads = grid.rows.flatMap((row, r) => row.map((cell, step) => padRect(step, r, cell))).join("");
  const caption = `last ${grid.steps} weeks · 1 step = 1 week · ${grid.total} contributions`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="rhythm-title rhythm-desc">
<title id="rhythm-title">${escapeXml(title)}</title>
<desc id="rhythm-desc">GitHub contributions drawn as a drum-machine pattern: ${escapeXml(caption)}.</desc>
<style>text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${PANEL.text}}.title{font-size:15px;font-weight:700;letter-spacing:3px}.label{font-size:11px;letter-spacing:1px}.step{font-size:10px;fill:${PANEL.muted}}.caption{font-size:11px;fill:${PANEL.muted}}</style>
<rect width="${width}" height="${height}" rx="14" fill="${PANEL.body}"/>
<text x="${LAYOUT.margin}" y="30" class="title">${escapeXml(title)}</text>
${stepNumbers(grid.steps)}${voiceLabels()}${pads}${playhead(grid.steps)}
<text x="${LAYOUT.margin}" y="${height - 14}" class="caption">${escapeXml(caption)}</text>
</svg>
`;
}
