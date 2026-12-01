import { TEXELS } from "./text-layout.js";
import { hash, lerp } from "./math.js";

export const REVEAL_STEPS = 4;
const INK_THRESHOLD = 110;

function drawMask(layout, w, h, pad) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  layout.runs.forEach(({ style, text, x, y }) => {
    ctx.font = style.font;
    ctx.letterSpacing = style.spacing || "0px";
    ctx.fillText(text, x + pad, y + pad);
  });
  layout.underlines.forEach(({ x, y, w: uw }) => ctx.fillRect(x + pad, y + pad, uw, 1.5));
  return ctx.getImageData(0, 0, w, h);
}

// Ink color: the field's own pixel under each texel, lifted toward the section tint.
function inkColor(grid, section, tx, ty, tint, seed) {
  const cx = section.x + Math.floor(tx / TEXELS);
  const cy = section.y + Math.floor(ty / TEXELS);
  const base = grid.colors[cy * grid.cols + cx];
  const jitter = (seed - 0.5) * 34;
  return base.map((v, i) => Math.max(0, Math.min(255, lerp(v, tint[i], 0.74) + jitter)));
}

function emptySteps(w, h) {
  return Array.from({ length: REVEAL_STEPS }, () => new ImageData(w, h));
}

// Builds REVEAL_STEPS images; step k holds the ink texels whose seed falls under (k+1)/STEPS,
// so drawing successive steps makes the letters sparkle in pixel by pixel.
export function buildSectionTexture(grid, section, layout, tint) {
  const w = section.w * TEXELS;
  const h = section.h * TEXELS;
  const pad = section.pad * TEXELS;
  const mask = drawMask(layout, w, h, pad).data;
  const steps = emptySteps(w, h);

  for (let i = 0; i < w * h; i++) {
    if (mask[i * 4 + 3] < INK_THRESHOLD) continue;
    const seed = hash(i + section.x * 7919);
    const [r, g, b] = inkColor(grid, section, i % w, Math.floor(i / w), tint, hash(i * 3.7));
    const first = Math.min(REVEAL_STEPS - 1, Math.floor(seed * REVEAL_STEPS));
    for (let k = first; k < REVEAL_STEPS; k++) {
      steps[k].data.set([r, g, b, 255], i * 4);
    }
  }

  return steps.map((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").putImageData(image, 0, 0);
    return canvas;
  });
}
