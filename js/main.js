import { buildSections, buildDetails } from "./content.js";
import { prepareSections, sectionAt, sectionCenter } from "./sections.js";
import { loadFieldGrid } from "./field-grid.js";
import { createCamera } from "./camera.js";
import { createRenderer } from "./renderer.js";
import { createLinkLayer } from "./link-layer.js";
import { createDrawer } from "./drawer.js";
import { createHeaderNav } from "./header-nav.js";
import { createIndexMenu } from "./index-menu.js";
import { createZoomControls } from "./zoom-controls.js";
import { navItems, indexGroups, currentSectionLabel } from "./nav-items.js";
import { createHint } from "./hint.js";
import { observeChrome } from "./chrome.js";
import { createPanBar } from "./pan-bar.js";
import { createFooterLinks } from "./footer-links.js";
import { CONTACT_LINKS } from "./content.js";
import { bindInput } from "./input.js";
import { phases } from "./phases.js";
import { READING_SCALE } from "./text-layout.js";
import { assetUrl } from "./assets.js";
import { landscape, gridUrls, placeInLandscape } from "./landscapes.js";
import { prefersReducedMotion } from "./dom.js";
import { renderScreenReaderContent } from "./sr-content.js";

const TAP_TRAVEL_BELOW = 1.7;

const $ = (selector) => document.querySelector(selector);

function focusScale(section, camera) {
  const cam = camera.state;
  const fit = Math.min((cam.vw * 0.94) / section.w, (camera.openHeight() * 0.94) / section.h);
  return Math.max(cam.minScale * 1.9, Math.min(READING_SCALE, fit));
}

function startLoop(camera, renderer, views) {
  let dirty = true;

  // Draws only when the camera moved; the field itself is still.
  function frame(now) {
    const flying = camera.step(now);
    if (dirty || flying) {
      const p = phases(camera.zoom());
      renderer.draw();
      views.forEach((update) => update(p, camera.zoom()));
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return () => {
    dirty = true;
  };
}

function createActions({ camera, sections, details, drawer }) {
  const duration = () => (prefersReducedMotion() ? 0 : 1200);

  const focus = (section) => {
    drawer.close();
    const { x, y } = sectionCenter(section);
    const scale = focusScale(section, camera);
    camera.flyTo(x, camera.centeredY(y, scale), scale, duration());
  };

  const actions = {
    focus,
    reset: () => {
      drawer.close();
      const home = camera.homeView();
      camera.flyTo(home.x, home.y, home.scale, duration());
    },
    open: (id) => details.has(id) && drawer.openNode(details.get(id)),
    goTo: (id) => {
      const section = sections.find((s) => s.id === id);
      if (section) focus(section);
    },
    tap: ({ x, y }) => {
      if (camera.zoom() >= TAP_TRAVEL_BELOW) return;
      const section = sectionAt(sections, ...camera.toWorld(x, y));
      if (section) focus(section);
    },
    zoomIn: () => camera.zoomAt(1.5),
    zoomOut: () => camera.zoomAt(1 / 1.5),
  };
  return actions;
}

async function init() {
  const stage = $(".stage");
  const grid = await loadFieldGrid(...gridUrls(landscape).map(assetUrl));
  const placed = buildSections().map((s) => placeInLandscape(s, landscape));
  const sections = prepareSections(grid, placed);
  const details = buildDetails();

  let invalidate = () => {};
  const camera = createCamera(grid.cols, grid.rows, () => invalidate());
  const renderer = createRenderer($(".stage__canvas"), grid, sections, camera);
  const drawer = createDrawer($(".drawer"));
  const actions = createActions({ camera, sections, details, drawer });

  const links = createLinkLayer($(".stage__layer"), sections, camera, actions.open);
  const hint = createHint($(".site-header__hint"), landscape.hints);
  const panBar = createPanBar($(".pan-bar"), camera, grid.cols);

  renderScreenReaderContent($(".sr-content"), sections);
  const setCurrent = createHeaderNav($(".site-header__nav"), navItems(sections), actions.goTo);
  const indexMenu = createIndexMenu($(".index-menu"), indexGroups(sections, details, actions));
  createZoomControls($(".zoom-controls"), actions);
  createFooterLinks($(".site-footer__links"), CONTACT_LINKS);
  $(".site-header__home").addEventListener("click", actions.reset);

  // Escape peels back one layer at a time: details, then the index, then the zoom.
  actions.escape = () => {
    if (drawer.isOpen()) drawer.close();
    else if (indexMenu.isOpen()) indexMenu.close();
    else actions.reset();
  };
  bindInput(stage, camera, actions);
  // Only the camera moves the landscape: undo the browser scrolling the stage
  // to reveal a focused link that's off-screen.
  stage.addEventListener("scroll", () => stage.scrollTo(0, 0));

  const resize = () => {
    renderer.resize(stage.clientWidth, stage.clientHeight);
    camera.resize(stage.clientWidth, stage.clientHeight);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  observeChrome($(".site-header"), $(".site-footer"), camera.setInsets);
  const home = camera.homeView();
  camera.flyTo(home.x, home.y, home.scale, 0);
  $(".stage__glow").style.backgroundImage = `url("${grid.image.src}")`;

  invalidate = startLoop(camera, renderer, [
    (p) => links.update(p.reveal),
    (p, z) => hint(z),
    () => panBar(),
    (p) => setCurrent(currentSectionLabel(sections, camera, p.reveal)),
  ]);
  stage.classList.add("stage--ready");
}

init().catch((error) => {
  console.error(error);
  const fallback = $(".stage__error");
  if (fallback) fallback.hidden = false;
});
