import type { PanoramaViewer } from "./panorama-types";

export function panoramaModalMotion(view: HTMLElement, viewer: PanoramaViewer, clear: () => void): { blocked: () => boolean; destroy: () => void } {
  const container = view.closest(".panorama");
  const reset = (): void => {
    clear();
    view.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
    viewer.stopMovement();
  };
  container?.addEventListener("panorama-input-reset", reset);
  return {
    blocked: () => Boolean(container?.querySelector("dialog[open]")),
    destroy: () => container?.removeEventListener("panorama-input-reset", reset),
  };
}
