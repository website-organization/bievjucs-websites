export function fitPanoramaFrame(container: HTMLElement): () => void {
  const embedding = window.frameElement;
  if (embedding?.tagName !== "IFRAME" || !container.hasAttribute("data-panorama-fit-frame")) return () => undefined;
  const frame = embedding as HTMLIFrameElement;
  const fitted = container.classList.contains("panorama-fit-frame");
  container.classList.add("panorama-fit-frame");
  const previousHeight = frame.style.height;
  let appliedHeight = previousHeight;
  let pending = 0;
  let disposed = false;
  const resize = (): void => {
    pending = 0;
    if (disposed || !frame.isConnected || document.fullscreenElement || container.classList.contains("panorama-viewport")) return;
    if (frame.clientWidth <= 0) return;
    const properties = [document.documentElement, document.body].flatMap((element) =>
      ["height", "min-height"].map((name) => ({
        element,
        name,
        value: element.style.getPropertyValue(name),
        priority: element.style.getPropertyPriority(name),
      })),
    );
    let naturalHeight = 0;
    try {
      for (const property of properties) property.element.style.setProperty(property.name, property.name === "height" ? "auto" : "0", "important");
      naturalHeight =
        document.body.getBoundingClientRect().bottom + window.scrollY + Math.max(0, parseFloat(getComputedStyle(document.body).marginBottom) || 0);
    } finally {
      for (const property of properties) {
        if (property.value) property.element.style.setProperty(property.name, property.value, property.priority);
        else property.element.style.removeProperty(property.name);
      }
    }
    const height = Math.min(4096, Math.max(240, Math.ceil(naturalHeight)));
    appliedHeight = `${height}px`;
    if (frame.style.height !== appliedHeight) frame.style.height = appliedHeight;
  };
  const schedule = (): void => {
    if (!disposed && !pending) pending = requestAnimationFrame(resize);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(container);
  observer.observe(document.body);
  const contentObserver = new MutationObserver(schedule);
  contentObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("fullscreenchange", schedule);
  void document.fonts.ready.then(schedule);
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(pending);
    observer.disconnect();
    contentObserver.disconnect();
    window.removeEventListener("resize", schedule);
    if (!fitted) container.classList.remove("panorama-fit-frame");
    document.removeEventListener("fullscreenchange", schedule);
    if (frame.style.height === appliedHeight) frame.style.height = previousHeight;
  };
}
