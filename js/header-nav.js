import { el } from "./dom.js";

// The header's visual navigation: one swatch per section, in the field's own colors.
function sectionLink(item, onSelect) {
  const link = el("button", "section-link");
  link.type = "button";
  const swatch = el("span", "section-link__swatch");
  swatch.style.setProperty("--swatch", item.swatch);
  link.append(swatch, el("span", "section-link__label", item.label));
  link.addEventListener("click", () => onSelect(item.id));
  return link;
}

export function createHeaderNav(nav, items, onSelect) {
  const links = new Map(items.map((item) => [item.label, sectionLink(item, onSelect)]));
  nav.append(...links.values());
  let current = null;

  // Marks the section being read; label groups patches that share a name (Work).
  return function setCurrent(label) {
    if (label === current) return;
    current = label;
    links.forEach((link, key) => {
      const active = key === label;
      link.classList.toggle("section-link--current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
}
