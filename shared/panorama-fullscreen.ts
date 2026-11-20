import "./panorama-fullscreen.css";
import type { PanoramaViewer } from "./panorama-types";

export function panoramaFullscreen(container: HTMLElement, viewer: PanoramaViewer): () => void {
  const button = container.querySelector<HTMLButtonElement>('[data-panorama-action="fullscreen"]');
  let restore: (() => void) | undefined;
  let disposed = false;
  let pending = false;
  const synchronize = (): void => {
    button?.setAttribute("aria-pressed", String(Boolean(restore) || document.fullscreenElement === container));
    viewer.resize();
  };
  const leave = (): void => {
    restore?.();
    restore = undefined;
    synchronize();
  };
  const enter = (): void => {
    if (disposed || restore) return;
    const parent = container.parentNode;
    const next = container.nextSibling;
    const active = document.activeElement;
    const scroll = { x: window.scrollX, y: window.scrollY };
    const elements = [document.documentElement, document.body];
    const overflow = elements.map((element) => [element.style.getPropertyValue("overflow"), element.style.getPropertyPriority("overflow")]);
    const viewport = container.classList.contains("panorama-viewport");
    document.body.append(container);
    container.classList.add("panorama-viewport");
    for (const element of elements) element.style.setProperty("overflow", "hidden", "important");
    restore = () => {
      if (!viewport) container.classList.remove("panorama-viewport");
      elements.forEach((element, index) => {
        const [value, priority] = overflow[index];
        if (value) element.style.setProperty("overflow", value, priority);
        else element.style.removeProperty("overflow");
      });
      if (parent) parent.insertBefore(container, next?.parentNode === parent ? next : null);
      window.scrollTo(scroll.x, scroll.y);
      if (active instanceof HTMLElement && active.isConnected) active.focus({ preventScroll: true });
    };
    synchronize();
  };
  const toggle = async (): Promise<void> => {
    if (disposed || pending) return;
    if (restore) return leave();
    pending = true;
    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else if (document.fullscreenEnabled && typeof container.requestFullscreen === "function") {
        try {
          await container.requestFullscreen();
        } catch {
          enter();
        }
      } else enter();
    } finally {
      pending = false;
    }
  };
  const key = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && restore) {
      event.preventDefault();
      leave();
    }
  };
  viewer.toggleFullscreen = () => {
    void toggle();
    return viewer;
  };
  document.addEventListener("fullscreenchange", synchronize);
  window.addEventListener("keydown", key);
  synchronize();
  return () => {
    disposed = true;
    if (restore) leave();
    if (document.fullscreenElement === container) void document.exitFullscreen().catch(() => undefined);
    document.removeEventListener("fullscreenchange", synchronize);
    window.removeEventListener("keydown", key);
  };
}
