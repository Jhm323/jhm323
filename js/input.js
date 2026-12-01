const DRAG_THRESHOLD = 4;

// Coordinates relative to the stage, regardless of which child got the event.
function local(surface, event) {
  const rect = surface.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

const isControl = (event) => Boolean(event.target.closest("button, a"));
const PAN_STEP = 80;

function bindWheel(surface, camera) {
  surface.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const { x, y } = local(surface, event);
      camera.zoomAt(Math.exp(-delta * 0.0016), x, y);
    },
    { passive: false },
  );
}

// Drag to pan, two fingers to pinch-zoom, tap to travel.
function bindPointers(surface, camera, onTap) {
  const pointers = new Map();
  let pinchDistance = 0;
  let dragged = 0;

  const points = () => [...pointers.values()];
  const midpoint = ([a, b]) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
  const distance = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);

  surface.addEventListener("pointerdown", (event) => {
    if (isControl(event)) return;
    surface.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, local(surface, event));
    dragged = 0;
    if (pointers.size === 2) pinchDistance = distance(points());
  });

  surface.addEventListener("pointermove", (event) => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    const next = local(surface, event);

    if (pointers.size === 1) {
      dragged += Math.abs(next.x - prev.x) + Math.abs(next.y - prev.y);
      if (dragged > DRAG_THRESHOLD) camera.panBy(next.x - prev.x, next.y - prev.y);
      pointers.set(event.pointerId, next);
      return;
    }
    pointers.set(event.pointerId, next);
    const pair = points().slice(0, 2);
    const d = distance(pair);
    const [mx, my] = midpoint(pair);
    if (pinchDistance > 0) camera.zoomAt(d / pinchDistance, mx, my);
    pinchDistance = d;
  });

  const release = (event) => {
    const wasTap = pointers.size === 1 && dragged <= DRAG_THRESHOLD && pointers.has(event.pointerId);
    if (wasTap && event.type === "pointerup") onTap(local(surface, event));
    pointers.delete(event.pointerId);
    pinchDistance = pointers.size === 2 ? distance(points()) : 0;
  };
  surface.addEventListener("pointerup", release);
  surface.addEventListener("pointercancel", release);
}

function bindKeys(camera, actions) {
  const keyMap = {
    ArrowLeft: () => camera.panBy(PAN_STEP, 0),
    ArrowRight: () => camera.panBy(-PAN_STEP, 0),
    ArrowUp: () => camera.panBy(0, PAN_STEP),
    ArrowDown: () => camera.panBy(0, -PAN_STEP),
    "+": () => camera.zoomAt(1.4),
    "=": () => camera.zoomAt(1.4),
    "-": () => camera.zoomAt(1 / 1.4),
    "0": actions.reset,
    Escape: actions.escape,
  };

  window.addEventListener("keydown", (event) => {
    const inField = event.target === document.body || event.target.dataset?.fieldSurface;
    const handler = keyMap[event.key];
    if (!handler || (!inField && event.key !== "Escape")) return;
    event.preventDefault();
    handler();
  });
}

export function bindInput(surface, camera, actions) {
  bindWheel(surface, camera);
  bindPointers(surface, camera, actions.tap);
  bindKeys(camera, actions);
}
