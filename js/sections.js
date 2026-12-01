import { layoutSection, TEXELS, SECTION_CELLS } from "./text-layout.js";
import { placeSections } from "./placement.js";
import { buildSectionTexture } from "./section-texture.js";
import { SECTION_STYLE } from "./section-style.js";

const PAD_CELLS = 2;

function measure(section) {
  const layout = layoutSection(section.blocks);
  const size = {
    w: SECTION_CELLS + PAD_CELLS * 2,
    h: Math.ceil(layout.height / TEXELS) + PAD_CELLS * 2,
  };
  return { ...section, layout, size, pad: PAD_CELLS, w: size.w, h: size.h };
}

// Lays out, places and paints every section into the field.
export function prepareSections(grid, sections) {
  const placed = placeSections(grid, sections.map(measure));
  return placed.map((section) => ({
    ...section,
    style: SECTION_STYLE[section.kind],
    steps: buildSectionTexture(grid, section, section.layout, SECTION_STYLE[section.kind].tint),
  }));
}

export function sectionAt(sections, wx, wy) {
  return sections.find((s) => wx >= s.x && wx < s.x + s.w && wy >= s.y && wy < s.y + s.h);
}

export const sectionCenter = (s) => ({ x: s.x + s.w / 2, y: s.y + s.h / 2 });
