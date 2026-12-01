import { SHAPES, ACCENTS } from "./shape-paths.js";

export const SPRITE_PX = 64;
export const MORPH_STEPS = 10;
export const VARIANTS = 2;

function canvas() {
  const c = document.createElement("canvas");
  c.width = SPRITE_PX;
  c.height = SPRITE_PX;
  return c;
}

// t = 0 is a full square pixel; as t rises the square shrinks away and the shape grows in its place.
function drawMorph(ctx, shape, t, v) {
  const s = SPRITE_PX;
  const c = s / 2;
  const side = s * (1 - t);
  ctx.beginPath();
  if (side > 0.5) ctx.roundRect(c - side / 2, c - side / 2, side, side, side * 0.5 * Math.min(1, t * 2));
  ctx.save();
  ctx.translate(c, c);
  ctx.scale(t, t);
  ctx.translate(-c, -c);
  if (t > 0) shape(ctx, s, v);
  ctx.restore();
  ctx.fill();
}

function drawAccent(ctx, accent, t) {
  const s = SPRITE_PX;
  ctx.save();
  ctx.translate(s / 2, s / 2);
  ctx.scale(t, t);
  ctx.translate(-s / 2, -s / 2);
  ctx.fillStyle = accent.color;
  ctx.beginPath();
  accent.draw(ctx, s);
  ctx.fill();
  ctx.restore();
}

// Pre-renders every kind × variant × morph step once, as white masks plus colored accents.
export function buildSprites() {
  const masks = {};
  const accents = {};
  Object.entries(SHAPES).forEach(([kind, shape]) => {
    masks[kind] = [];
    accents[kind] = ACCENTS[kind] ? [] : null;
    for (let v = 0; v < VARIANTS; v++) {
      masks[kind][v] = [];
      if (accents[kind]) accents[kind][v] = [];
      for (let step = 0; step < MORPH_STEPS; step++) {
        const t = step / (MORPH_STEPS - 1);
        const mask = canvas();
        const ctx = mask.getContext("2d");
        ctx.fillStyle = "#fff";
        drawMorph(ctx, shape, t, v);
        masks[kind][v][step] = mask;
        if (accents[kind]) {
          const accent = canvas();
          drawAccent(accent.getContext("2d"), ACCENTS[kind], t);
          accents[kind][v][step] = accent;
        }
      }
    }
  });
  return { masks, accents };
}
