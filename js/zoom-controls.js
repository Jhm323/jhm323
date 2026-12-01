import { el } from "./dom.js";

function zoomButton(symbol, label, onClick) {
  const button = el("button", "zoom-controls__button", symbol);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

export function createZoomControls(root, actions) {
  root.append(
    zoomButton("+", "Zoom in", actions.zoomIn),
    zoomButton("−", "Zoom out", actions.zoomOut),
  );
}
