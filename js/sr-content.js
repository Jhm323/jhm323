import { el } from "./dom.js";

// The canvas is decorative to assistive tech; this mirrors every section as plain text.
const RENDER = {
  eyebrow: (b) => el("p", null, b.text),
  title: (b) => el("h2", null, b.text),
  text: (b) => el("p", null, b.text),
  meta: (b) => el("p", null, b.text),
  entries: (b) => {
    const ul = el("ul");
    b.items.forEach((item) => ul.append(el("li", null, `${item.title}: ${item.text}`)));
    return ul;
  },
  links: () => null,
};

export function renderScreenReaderContent(root, sections) {
  sections.forEach((section) => {
    const article = el("article");
    section.blocks.forEach((block) => {
      const node = RENDER[block.type](block);
      if (node) article.append(node);
    });
    root.append(article);
  });
}
