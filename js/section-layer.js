import { REVEAL_STEPS } from "./section-texture.js";
import { READING_SCALE } from "./text-layout.js";
import { smoothstep } from "./math.js";

const ATMOSPHERE = 0.68;
// Extra depth added once the text is close enough to read.
const READING_DEPTH = 0.24;
const MAX_ALPHA = 0.94;

// 0 while browsing, 1 at reading distance (measured in screen px per cell,
// so it means the same thing on a phone and a wide monitor).
const readingAmount = (scale) => smoothstep(READING_SCALE * 0.55, READING_SCALE * 0.85, scale);

function isOnScreen(camera, s) {
  const [x, y] = camera.toScreen(s.x, s.y);
  const { scale, vw, vh } = camera.state;
  return x + s.w * scale > 0 && x < vw && y + s.h * scale > 0 && y < vh;
}

// A soft, feathered deepening of the field behind the text: no edges, no box.
// Up close it grows deeper and its solid middle widens to cover the whole text block.
function drawAtmosphere(ctx, camera, s, amount, reading) {
  const { scale } = camera.state;
  const center = Math.min(MAX_ALPHA, (ATMOSPHERE + READING_DEPTH * reading) * amount);
  // At reading distance the solid middle reaches past the text block's corners
  // (a rectangle's corners sit at about 1.41x its half-size), then feathers out.
  const plateau = 0.6 + 0.2 * reading;
  const reach = 0.5 * reading;
  const [cx, cy] = camera.toScreen(s.x + s.w / 2, s.y + s.h / 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale((s.w / 2) * scale * (1.3 + reach), (s.h / 2) * scale * (1.4 + reach));
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, `rgba(${s.style.shade}, ${center})`);
  gradient.addColorStop(plateau, `rgba(${s.style.shade}, ${center * (0.8 + 0.15 * reading)})`);
  gradient.addColorStop(1, `rgba(${s.style.shade}, 0)`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawInk(ctx, camera, s, reveal) {
  const { scale } = camera.state;
  const [x, y] = camera.toScreen(s.x, s.y);
  const progress = reveal * REVEAL_STEPS;
  const full = Math.min(REVEAL_STEPS, Math.floor(progress));
  const draw = (step, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(s.steps[step], x, y, s.w * scale, s.h * scale);
  };
  ctx.imageSmoothingEnabled = false;
  if (full > 0) draw(full - 1, 1);
  if (full < REVEAL_STEPS) draw(full, progress - full);
  ctx.globalAlpha = 1;
}

export function drawSections(ctx, camera, sections, reveal) {
  if (reveal <= 0.001) return;
  const reading = readingAmount(camera.state.scale);
  sections.forEach((s) => {
    if (!isOnScreen(camera, s)) return;
    drawAtmosphere(ctx, camera, s, reveal * s.style.depth, reading);
    drawInk(ctx, camera, s, reveal);
  });
}
