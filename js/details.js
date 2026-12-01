import { el, link } from "./dom.js";

function list(items, className = "detail__list") {
  const ul = el("ul", className);
  items.forEach((item) => ul.append(el("li", "detail__item", item)));
  return ul;
}

function section(label, ...children) {
  const wrap = el("section", "detail__section");
  wrap.append(el("h3", "detail__label", label), ...children);
  return wrap;
}

function links(pairs) {
  const row = el("div", "detail__links");
  pairs.forEach(([text, href]) => row.append(link("detail__link", href, text)));
  return row;
}

function projectImage(src, title) {
  const img = el("img", "detail__image");
  img.src = src;
  img.alt = `Screenshot of ${title}`;
  return img;
}

function projectLinks(project) {
  const pairs = [
    ["Live site", project.live],
    ["Code", project.repo],
  ].filter(([, href]) => href);
  return pairs.length ? [links(pairs)] : [];
}

const RENDERERS = {
  profile: (node) => [
    ...node.paragraphs.map((p) => el("p", "detail__text", p)),
    section("Ongoing focus", list(node.focus)),
  ],

  project: ({ project, image }) => [
    ...(image ? [projectImage(image, project.title)] : []),
    el("p", "detail__text", project.summary),
    section("The problem", el("p", "detail__text", project.problem)),
    section("The key decision", el("p", "detail__text", project.decision)),
    section("What it does", list(project.features)),
    section("Built with", list(project.tech, "detail__chips")),
    ...(project.status ? [section("Status", el("p", "detail__text", project.status))] : []),
    ...projectLinks(project),
  ],
};

export function renderDetail(node) {
  const render = RENDERERS[node.kind];
  if (!render) throw new Error(`No detail renderer for kind "${node.kind}"`);
  return render(node);
}
