import { el, clear } from "./dom.js";
import { renderDetail } from "./details.js";

export function createDrawer(root) {
  const eyebrow = root.querySelector(".drawer__eyebrow");
  const title = root.querySelector(".drawer__title");
  const content = root.querySelector(".drawer__content");
  const closeButton = root.querySelector(".drawer__close");
  let returnFocus = null;

  function show(eyebrowText, titleText, children) {
    returnFocus = document.activeElement;
    eyebrow.textContent = eyebrowText;
    title.textContent = titleText;
    clear(content);
    content.append(...children);
    content.scrollTop = 0;
    root.classList.add("drawer--open");
    root.removeAttribute("inert");
    closeButton.focus();
  }

  function close() {
    if (!isOpen()) return;
    root.classList.remove("drawer--open");
    root.setAttribute("inert", "");
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }

  const isOpen = () => root.classList.contains("drawer--open");

  closeButton.addEventListener("click", close);

  return {
    openNode: (node) => show(node.eyebrow, node.title, renderDetail(node)),
    close,
    isOpen,
  };
}
