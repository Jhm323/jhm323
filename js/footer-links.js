import { link } from "./dom.js";

export function createFooterLinks(root, links) {
  root.append(...links.map(([label, href]) => link("site-footer__link", href, label)));
}
