import { KIND } from "./palette.js";

// Each kind's pixel shape, drawn into an s×s box. v (0 or 1) picks a variant
// so neighbouring pixels aren't identical stamps.
const TAU = Math.PI * 2;

function circle(ctx, x, y, r) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, TAU);
}

function ellipse(ctx, x, y, rx, ry, rot) {
  ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
}

function ring(ctx, s, count, dist, draw, offset) {
  const c = s / 2;
  for (let i = 0; i < count; i++) {
    const a = offset + (i / count) * TAU - Math.PI / 2;
    draw(c + Math.cos(a) * dist, c + Math.sin(a) * dist, a);
  }
}

// Five round petals: the lupine flower pixel.
function flower(ctx, s, v) {
  ring(ctx, s, 5, s * 0.25, (x, y) => circle(ctx, x, y, s * 0.19), v * 0.31);
  circle(ctx, s / 2, s / 2, s * 0.16);
}

// Eight pointed rays: the goldfield sunburst pixel.
function sunburst(ctx, s, v) {
  ring(ctx, s, 8, s * 0.25, (x, y, a) => ellipse(ctx, x, y, s * 0.2, s * 0.075, a), v * 0.39);
  circle(ctx, s / 2, s / 2, s * 0.15);
}

const BLADES = [
  { x: -0.2, lean: -0.14, h: 0.78 },
  { x: 0, lean: 0.04, h: 0.94 },
  { x: 0.19, lean: 0.17, h: 0.7 },
];

// Three tapered blades rising from the pixel's floor: the grass pixel.
function grass(ctx, s, v) {
  const flip = v ? -1 : 1;
  const floor = s * 0.97;
  const w = s * 0.075;
  BLADES.forEach((blade) => {
    const base = s / 2 + blade.x * s * flip;
    const tipX = s / 2 + (blade.x + blade.lean) * s * flip;
    const tipY = floor - blade.h * s;
    ctx.moveTo(base - w, floor);
    ctx.quadraticCurveTo(base - w * 0.4, floor - blade.h * s * 0.55, tipX, tipY);
    ctx.quadraticCurveTo(base + w * 0.4, floor - blade.h * s * 0.45, base + w, floor);
    ctx.closePath();
  });
}

// Two smooth stones: the soil pixel.
function pebbles(ctx, s, v) {
  const flip = v ? -1 : 1;
  const c = s / 2;
  ellipse(ctx, c - 0.07 * s * flip, c + 0.1 * s, s * 0.32, s * 0.24, 0.15 * flip);
  ellipse(ctx, c + 0.24 * s * flip, c - 0.2 * s, s * 0.16, s * 0.12, -0.3 * flip);
}

// A small puff: the sky pixel.
function cloud(ctx, s, v) {
  const flip = v ? -1 : 1;
  const c = s / 2;
  circle(ctx, c - 0.18 * s * flip, c + 0.08 * s, s * 0.18);
  circle(ctx, c + 0.02 * s * flip, c - 0.06 * s, s * 0.24);
  circle(ctx, c + 0.22 * s * flip, c + 0.1 * s, s * 0.16);
  ctx.rect(c - 0.18 * s, c + 0.08 * s, 0.4 * s, 0.18 * s);
}

// A cupped bloom: the poppy pixel.
function cup(ctx, s) {
  const c = s / 2;
  circle(ctx, c, c + 0.08 * s, s * 0.3);
  ring(ctx, s, 3, s * 0.24, (x, y) => circle(ctx, x, y - 0.06 * s, s * 0.15), Math.PI / 3);
}

// Two stacked crescents: the lake's ripple pixel.
function ripple(ctx, s, v) {
  const c = s / 2;
  const shift = (v ? 0.08 : -0.08) * s;
  [
    [c - shift, c - 0.12 * s],
    [c + shift, c + 0.18 * s],
  ].forEach(([x, y]) => {
    ctx.moveTo(x - 0.36 * s, y);
    ctx.quadraticCurveTo(x, y - 0.26 * s, x + 0.36 * s, y);
    ctx.quadraticCurveTo(x, y - 0.1 * s, x - 0.36 * s, y);
    ctx.closePath();
  });
}

// Dry-stacked stones in two courses, offset like a wall: the stone pixel.
function stackedStones(ctx, s, v) {
  const gap = 0.05 * s;
  const courses = v
    ? [[0.04, 0.5], [0.5, 0.46], [0.04, 0.3], [0.3, 0.66]]
    : [[0.04, 0.4], [0.4, 0.56], [0.04, 0.62], [0.62, 0.34]];
  courses.forEach(([x, w], i) => {
    const y = i < 2 ? 0.06 * s : 0.52 * s;
    ctx.roundRect(x * s + gap / 2, y, w * s - gap, 0.42 * s, 0.14 * s);
  });
}

// A worn, squarish flagstone: the path pixel.
function paving(ctx, s, v) {
  const inset = 0.08 * s;
  const tilt = v ? 0.04 * s : -0.04 * s;
  ctx.moveTo(inset + tilt, inset);
  ctx.lineTo(s - inset, inset - tilt);
  ctx.lineTo(s - inset - tilt, s - inset);
  ctx.lineTo(inset, s - inset + tilt);
  ctx.closePath();
}

export const SHAPES = {
  [KIND.lupine]: flower,
  [KIND.goldfield]: sunburst,
  [KIND.grass]: grass,
  [KIND.soil]: pebbles,
  [KIND.sky]: cloud,
  [KIND.poppy]: cup,
  [KIND.water]: ripple,
  [KIND.stone]: stackedStones,
  [KIND.path]: paving,
};

// Small fixed-color details painted on top of a kind's shape.
export const ACCENTS = {
  [KIND.lupine]: { color: "#f6f1ff", draw: (ctx, s) => circle(ctx, s / 2, s / 2, s * 0.09) },
  [KIND.goldfield]: { color: "#d98e04", draw: (ctx, s) => circle(ctx, s / 2, s / 2, s * 0.11) },
  [KIND.poppy]: { color: "#2f3d14", draw: (ctx, s) => circle(ctx, s / 2, s / 2 + 0.06 * s, s * 0.09) },
};
