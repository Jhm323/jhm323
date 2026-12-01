import { sectionAt, sectionCenter } from "./sections.js";

const ACTIVE_FROM_REVEAL = 0.5;

const titleOf = (section) => section.blocks.find((b) => b.type === "title").text;

// One header swatch per section label (both goldfield patches share "Work").
export function navItems(sections) {
  const seen = new Set();
  return sections
    .filter((s) => !seen.has(s.label) && seen.add(s.label))
    .map((s) => ({ id: s.id, label: s.label, swatch: s.style.swatch }));
}

export function indexGroups(sections, details, actions) {
  const sectionItems = sections.map((s) => ({
    eyebrow: s.label,
    title: titleOf(s),
    swatch: s.style.swatch,
    onSelect: () => actions.focus(s),
  }));
  const detailItems = [...details.values()].map((d) => ({
    eyebrow: d.eyebrow,
    title: d.title,
    onSelect: () => actions.open(d.id),
  }));
  return [
    ["In the field", sectionItems],
    ["Details", detailItems],
  ];
}

// The section being read: the one under the view's center, else the nearest one.
export function currentSectionLabel(sections, camera, reveal) {
  if (reveal < ACTIVE_FROM_REVEAL) return null;
  const { x, y } = camera.state;
  const under = sectionAt(sections, x, y);
  if (under) return under.label;
  const distance = (s) => {
    const c = sectionCenter(s);
    return Math.hypot(c.x - x, c.y - y);
  };
  return sections.reduce((a, b) => (distance(a) <= distance(b) ? a : b)).label;
}
