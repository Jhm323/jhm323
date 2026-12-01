import { clamp, lerp, easeInOutCubic } from "./math.js";

const MAX_ZOOM = 14; // deepest zoom, relative to filling the screen
// The home view shows the whole photo with a little room around it, but never
// pulls back so far that a tall phone screen shows only a thin strip.
const HOME_FIT = 0.78;
const MAX_PULLBACK = 0.7;

// Keeps the view on the photo. The view may reach past each edge by the space
// the header or footer covers there (in cells), so edge content can sit in the open.
function clampAxis(center, half, size, before = 0, after = 0) {
  const low = half - before;
  const high = size - half + after;
  return low > high ? clamp(center, high, low) : clamp(center, low, high);
}

// Camera in field-cell coordinates: (x, y) is the view center, scale is px per cell.
export function createCamera(cols, rows, onChange) {
  const cam = { x: cols / 2, y: rows / 2, scale: 1, minScale: 1, maxScale: 1, vw: 1, vh: 1 };
  // Screen space covered by the header and footer; the photo frames itself between them.
  const insets = { top: 0, bottom: 0 };
  let flight = null;

  function constrain() {
    cam.scale = clamp(cam.scale, cam.minScale, cam.maxScale);
    cam.x = clampAxis(cam.x, cam.vw / cam.scale / 2, cols);
    cam.y = clampAxis(cam.y, cam.vh / cam.scale / 2, rows, insets.top / cam.scale, insets.bottom / cam.scale);
  }

  function changed() {
    constrain();
    onChange();
  }

  function resize(vw, vh) {
    cam.vw = vw;
    cam.vh = vh;
    const cover = Math.max(vw / cols, vh / rows);
    const contain = Math.min(vw / cols, (vh - insets.top - insets.bottom) / rows);
    cam.minScale = Math.max(contain * HOME_FIT, cover * MAX_PULLBACK);
    cam.maxScale = cover * MAX_ZOOM;
    changed();
  }

  const zoom = () => cam.scale / cam.minScale;

  const toScreen = (wx, wy) => [
    (wx - cam.x) * cam.scale + cam.vw / 2,
    (wy - cam.y) * cam.scale + cam.vh / 2,
  ];

  const toWorld = (sx, sy) => [
    (sx - cam.vw / 2) / cam.scale + cam.x,
    (sy - cam.vh / 2) / cam.scale + cam.y,
  ];

  function panBy(dx, dy) {
    flight = null;
    cam.x -= dx / cam.scale;
    cam.y -= dy / cam.scale;
    changed();
  }

  // Zoom while keeping the world point under (sx, sy) fixed on screen.
  function zoomAt(factor, sx = cam.vw / 2, sy = cam.vh / 2) {
    flight = null;
    const [wx, wy] = toWorld(sx, sy);
    cam.scale = clamp(cam.scale * factor, cam.minScale, cam.maxScale);
    cam.x = wx - (sx - cam.vw / 2) / cam.scale;
    cam.y = wy - (sy - cam.vh / 2) / cam.scale;
    changed();
  }

  function setInsets(top, bottom) {
    insets.top = top;
    insets.bottom = bottom;
    resize(cam.vw, cam.vh);
  }

  // Camera y that puts world point y in the middle of the open space between header and footer.
  const centeredY = (y, scale) => y - (insets.top - insets.bottom) / 2 / scale;

  const openHeight = () => cam.vh - insets.top - insets.bottom;

  // The whole-photo view.
  const homeView = () => ({ x: cols / 2, y: centeredY(rows / 2, cam.minScale), scale: cam.minScale });

  function flyTo(x, y, scale, duration = 1100) {
    const from = { x: cam.x, y: cam.y, scale: cam.scale };
    flight = { from, to: { x, y, scale }, start: performance.now(), duration };
    if (duration <= 0) step(performance.now() + 1);
  }

  // Advances an active flight. Returns true while still animating.
  function step(now) {
    if (!flight) return false;
    const t = clamp((now - flight.start) / flight.duration, 0, 1);
    const e = easeInOutCubic(t);
    const { from, to } = flight;
    // Interpolate scale in log space so zooming feels even; dip out mid-flight.
    const logScale = lerp(Math.log(from.scale), Math.log(to.scale), e);
    const dip = Math.sin(Math.PI * e) * 0.35;
    cam.scale = Math.exp(logScale - dip);
    cam.x = lerp(from.x, to.x, e);
    cam.y = lerp(from.y, to.y, e);
    if (t >= 1) flight = null;
    changed();
    return flight !== null;
  }

  return { state: cam, resize, setInsets, centeredY, openHeight, zoom, homeView, toScreen, toWorld, panBy, zoomAt, flyTo, step };
}
