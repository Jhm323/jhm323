import { buildSprites, MORPH_STEPS, VARIANTS } from "./sprites.js";
import { drawSections } from "./section-layer.js";
import { phases } from "./phases.js";

// Below this many screen px per cell, shapes are too small to read: draw plain pixels.
const MIN_SHAPE_PX = 4;

// Push each color away from its gray value so shaped pixels read fresh, not muddy.
function vivid([r, g, b]) {
  const gray = (r + g + b) / 3;
  return [r, g, b].map((v) => Math.min(255, gray + (v - gray) * 1.35 + 10));
}

function vividImage(grid) {
  const canvas = document.createElement("canvas");
  canvas.width = grid.cols;
  canvas.height = grid.rows;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(grid.cols, grid.rows);
  grid.colors.forEach((color, i) => image.data.set([...vivid(color), 255], i * 4));
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function visibleRange(cam, grid) {
  const halfW = cam.vw / cam.scale / 2;
  const halfH = cam.vh / cam.scale / 2;
  return {
    c0: Math.max(0, Math.floor(cam.x - halfW)),
    c1: Math.min(grid.cols - 1, Math.ceil(cam.x + halfW)),
    r0: Math.max(0, Math.floor(cam.y - halfH)),
    r1: Math.min(grid.rows - 1, Math.ceil(cam.y + halfH)),
  };
}

function createLayer() {
  const canvas = document.createElement("canvas");
  return { canvas, ctx: canvas.getContext("2d") };
}

export function createRenderer(canvas, grid, sections, camera) {
  const ctx = canvas.getContext("2d");
  const pixels = vividImage(grid);
  const sprites = buildSprites();
  const variants = Array.from(grid.seeds, (seed) => Math.floor(seed * VARIANTS));
  const color = createLayer();
  const mask = createLayer();

  function resize(width, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [canvas, color.canvas, mask.canvas].forEach((c) => {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    });
    [ctx, color.ctx, mask.ctx].forEach((c) => c.setTransform(dpr, 0, 0, dpr, 0, 0));
  }

  // A soft shadow under the photo when it's smaller than the screen.
  function drawFrameShadow(cam) {
    const [x, y] = camera.toScreen(0, 0);
    const w = grid.cols * cam.scale;
    const h = grid.rows * cam.scale;
    if (x <= 0 && y <= 0 && x + w >= cam.vw && y + h >= cam.vh) return;
    ctx.save();
    ctx.shadowColor = "rgba(16, 20, 10, 0.45)";
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#000";
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function drawPixels(target, cam, smooth) {
    const [x, y] = camera.toScreen(0, 0);
    target.imageSmoothingEnabled = smooth;
    target.drawImage(smooth ? grid.image : pixels, x, y, grid.cols * cam.scale, grid.rows * cam.scale);
  }

  // Soft, darkened field that shows in the gaps between shaped pixels.
  function drawGround(cam, morph) {
    drawPixels(ctx, cam, true);
    const [x, y] = camera.toScreen(0, 0);
    ctx.fillStyle = `rgba(24, 34, 12, ${0.3 * morph})`;
    ctx.fillRect(x, y, grid.cols * cam.scale, grid.rows * cam.scale);
  }

  function stampCells(target, cam, step, pick) {
    const range = visibleRange(cam, grid);
    const size = cam.scale;
    for (let r = range.r0; r <= range.r1; r++) {
      for (let c = range.c0; c <= range.c1; c++) {
        const i = r * grid.cols + c;
        const sprite = pick(grid.kinds[i], variants[i], step);
        if (!sprite) continue;
        const [x, y] = camera.toScreen(c, r);
        target.drawImage(sprite, x, y, size, size);
      }
    }
  }

  // Colored pixels, cut out through a mask of each cell's kind-shaped stencil.
  function drawShapedPixels(cam, morph) {
    const step = Math.round(morph * (MORPH_STEPS - 1));
    mask.ctx.clearRect(0, 0, cam.vw, cam.vh);
    stampCells(mask.ctx, cam, step, (kind, v, s) => sprites.masks[kind][v][s]);

    color.ctx.globalCompositeOperation = "source-over";
    color.ctx.clearRect(0, 0, cam.vw, cam.vh);
    drawPixels(color.ctx, cam, false);
    color.ctx.globalCompositeOperation = "destination-in";
    color.ctx.drawImage(mask.canvas, 0, 0, cam.vw, cam.vh);
    color.ctx.globalCompositeOperation = "source-over";
    stampCells(color.ctx, cam, step, (kind, v, s) => sprites.accents[kind]?.[v][s]);

    ctx.drawImage(color.canvas, 0, 0, cam.vw, cam.vh);
  }

  function draw() {
    const cam = camera.state;
    const p = phases(camera.zoom());
    ctx.clearRect(0, 0, cam.vw, cam.vh);
    drawFrameShadow(cam);
    if (p.morph < 0.02 || cam.scale < MIN_SHAPE_PX) {
      drawPixels(ctx, cam, false);
    } else {
      drawGround(cam, p.morph);
      drawShapedPixels(cam, p.morph);
    }
    drawSections(ctx, camera, sections, p.reveal);
  }

  return { resize, draw };
}
