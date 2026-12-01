import { clamp } from "./math.js";

const KEY_STEP = 0.08; // share of the landscape moved per arrow press

// A horizontal scroll bar for the landscape: the thumb shows which slice of the
// photo is in view, and dragging it (or the arrow keys) slides the view sideways.
export function createPanBar(root, camera, cols) {
  const thumb = root.querySelector(".pan-bar__thumb");
  let drag = null;

  const viewWidth = () => camera.state.vw / camera.state.scale;

  // World x of the view's left edge, from 0 to cols - viewWidth.
  const leftEdge = () => camera.state.x - viewWidth() / 2;

  function moveViewBy(worldDx) {
    camera.panBy(-worldDx * camera.state.scale, 0);
  }

  function moveViewTo(left) {
    moveViewBy(clamp(left, 0, cols - viewWidth()) - leftEdge());
  }

  function update() {
    const share = viewWidth() / cols;
    const scrollable = share < 0.995;
    root.classList.toggle("pan-bar--hidden", !scrollable);
    root.toggleAttribute("inert", !scrollable);
    if (!scrollable) return;
    const position = clamp(leftEdge() / (cols - viewWidth()), 0, 1);
    thumb.style.width = `${share * 100}%`;
    thumb.style.left = `${position * (1 - share) * 100}%`;
    root.setAttribute("aria-valuenow", String(Math.round(position * 100)));
  }

  thumb.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    drag = { startX: event.clientX, startLeft: leftEdge() };
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const worldPerPx = cols / root.clientWidth;
    moveViewTo(drag.startLeft + (event.clientX - drag.startX) * worldPerPx);
  });
  const endDrag = () => {
    drag = null;
  };
  thumb.addEventListener("pointerup", endDrag);
  thumb.addEventListener("pointercancel", endDrag);

  // Clicking the track jumps the view so it centers on that spot.
  root.addEventListener("pointerdown", (event) => {
    if (event.target === thumb) return;
    const rect = root.getBoundingClientRect();
    const share = (event.clientX - rect.left) / rect.width;
    moveViewTo(share * cols - viewWidth() / 2);
  });

  root.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const step = steps[event.key];
    if (Number.isFinite(step)) moveViewBy(step * KEY_STEP * cols);
    else moveViewTo(step < 0 ? 0 : cols);
  });

  return update;
}
