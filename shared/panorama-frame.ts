export function fitPanoramaFrame(container: HTMLElement): () => void {
  const embedding = window.frameElement;
  if (embedding?.tagName !== "IFRAME" || !container.hasAttribute("data-panorama-fit-frame")) return () => undefined;
  const frame = embedding as HTMLIFrameElement;
  const previousHeight = frame.style.height;
  let appliedHeight = previousHeight;
  let width = -1;
  let pending = 0;
  let disposed = false;
  const resize = (): void => {
    pending = 0;
    if (disposed || !frame.isConnected || document.fullscreenElement || container.classList.contains("panorama-viewport")) return;
    if (frame.clientWidth <= 0) return;
    if (frame.clientWidth !== width) {
      width = frame.clientWidth;
      frame.style.height = "1px";
    }
    const height = Math.min(4096, Math.max(240, Math.ceil(document.documentElement.scrollHeight)));
    appliedHeight = `${height}px`;
    if (frame.style.height !== appliedHeight) frame.style.height = appliedHeight;
  };
  const schedule = (): void => {
    if (!disposed && !pending) pending = requestAnimationFrame(resize);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(container);
  observer.observe(document.body);
  window.addEventListener("resize", schedule);
  document.addEventListener("fullscreenchange", schedule);
  void document.fonts.ready.then(schedule);
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(pending);
    observer.disconnect();
    window.removeEventListener("resize", schedule);
    document.removeEventListener("fullscreenchange", schedule);
    if (frame.style.height === appliedHeight) frame.style.height = previousHeight;
  };
}
