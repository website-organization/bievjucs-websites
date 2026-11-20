import { horizontalFov, originalFov, panoramaFovBounds } from "./panorama-scenes";
import type { PanoramaScene, PanoramaViewer } from "./panorama-types";

export function panoramaTouchZoom(
  view: HTMLElement,
  viewer: PanoramaViewer,
  scene: () => PanoramaScene,
): { move: (ratio: number) => void; update: (frames: number) => void; clear: () => void } {
  let target: number | undefined;
  const current = (): number => originalFov(viewer.getHfov(), scene().fov_mode ?? 0, view.clientWidth, view.clientHeight);
  const bounded = (value: number): number => {
    const entry = scene();
    const mode = entry.fov_mode ?? 0;
    const bounds = panoramaFovBounds(entry, view.clientWidth, view.clientHeight);
    const minimum = originalFov(bounds.min, mode, view.clientWidth, view.clientHeight);
    const maximum = originalFov(bounds.max, mode, view.clientWidth, view.clientHeight);
    return Math.max(minimum, Math.min(maximum, value));
  };
  const set = (value: number): void => {
    viewer.setHfov(horizontalFov(value, scene().fov_mode ?? 0, view.clientWidth, view.clientHeight), false);
  };
  return {
    move: (ratio) => {
      if (!Number.isFinite(ratio) || ratio <= 0) throw new Error("Pinch-Zoom benötigt einen gültigen Berührungsabstand");
      target = bounded((360 / Math.PI) * Math.atan(Math.tan(((target ?? current()) * Math.PI) / 360) * ratio));
      if (scene().control.simulatemass === "0") {
        set(target);
        target = undefined;
      }
    },
    update: (frames) => {
      if (target === undefined || frames <= 0) return;
      target = bounded(target);
      const value = current();
      const next = target + (value - target) * 0.6 ** frames;
      if (Math.abs(next - target) < 0.001) {
        set(target);
        target = undefined;
      } else set(next);
    },
    clear: () => {
      target = undefined;
    },
  };
}
