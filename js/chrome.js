// Keeps the camera and the CSS in step with the header's and footer's real heights,
// which change as they wrap on narrower screens.
export function observeChrome(header, footer, setInsets) {
  const root = document.documentElement;
  const measure = () => {
    const top = header.offsetHeight;
    const bottom = footer.offsetHeight;
    root.style.setProperty("--header-h", `${top}px`);
    root.style.setProperty("--footer-h", `${bottom}px`);
    setInsets(top, bottom);
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(footer);
}
