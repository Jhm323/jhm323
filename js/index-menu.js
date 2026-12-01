import { el } from "./dom.js";

function menuItem(item) {
  const button = el("button", "index-menu__item");
  button.type = "button";
  if (item.swatch) {
    const swatch = el("span", "index-menu__swatch");
    swatch.style.setProperty("--swatch", item.swatch);
    button.append(swatch);
  }
  const text = el("span", "index-menu__text");
  text.append(el("span", "index-menu__eyebrow", item.eyebrow), el("span", "index-menu__title", item.title));
  button.append(text);
  button.addEventListener("click", item.onSelect);
  const li = el("li");
  li.append(button);
  return li;
}

function group(heading, items) {
  const wrap = el("section", "index-menu__group");
  const list = el("ul", "index-menu__list");
  list.append(...items.map(menuItem));
  wrap.append(el("h2", "index-menu__heading", heading), list);
  return wrap;
}

// A collapsible index pinned to the header: once opened it stays open while you
// move around the field, until it's toggled shut or Escape is pressed.
export function createIndexMenu(root, groups) {
  const toggle = root.querySelector(".index-menu__toggle");
  const panel = root.querySelector(".index-menu__panel");
  panel.append(...groups.map(([heading, items]) => group(heading, items)));

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    root.classList.toggle("index-menu--open", open);
    panel.hidden = !open;
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));

  return { isOpen, close: () => setOpen(false) };
}
