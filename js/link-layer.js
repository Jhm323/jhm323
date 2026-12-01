import { el } from "./dom.js";
import { TEXELS } from "./text-layout.js";

const VISIBLE_FROM = 0.85;

function createHotspot(link, onAction) {
  const isInternal = link.action.startsWith("open:");
  const node = el(isInternal ? "button" : "a", "hotspot");
  node.setAttribute("aria-label", link.label);
  if (isInternal) {
    node.type = "button";
    node.addEventListener("click", () => onAction(link.action.slice(5)));
  } else {
    node.href = link.action;
    if (/^https?:/.test(link.action)) {
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
  }
  return node;
}

// Invisible, focusable hit areas laid exactly over the pixel-written links.
export function createLinkLayer(layer, sections, camera, onAction) {
  const hotspots = sections.flatMap((section) =>
    section.layout.links.map((link) => {
      const node = createHotspot(link, onAction);
      layer.append(node);
      const origin = { x: section.x + section.pad, y: section.y + section.pad };
      return { node, link, origin };
    }),
  );

  function update(reveal) {
    const visible = reveal >= VISIBLE_FROM;
    const { scale } = camera.state;
    hotspots.forEach(({ node, link, origin }) => {
      node.toggleAttribute("inert", !visible);
      node.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const [x, y] = camera.toScreen(origin.x + link.x / TEXELS, origin.y + link.y / TEXELS);
      node.style.transform = `translate(${x - 4}px, ${y}px)`;
      node.style.width = `${(link.w / TEXELS) * scale + 8}px`;
      node.style.height = `${(link.h / TEXELS) * scale}px`;
    });
  }

  return { update };
}
