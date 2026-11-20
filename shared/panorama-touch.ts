import { movePanoramaTouch, panoramaTouchGeometry } from "./panorama-touch-geometry";
import { panoramaTouchZoom } from "./panorama-touch-zoom";
import type { PanoramaTouchPoint } from "./panorama-touch-geometry";
import type { PanoramaScene, PanoramaViewer } from "./panorama-types";

export function panoramaTouch(
  view: HTMLElement,
  viewer: PanoramaViewer,
  scene: () => PanoramaScene,
  interact: () => void,
): { update: (at: number) => void; held: () => boolean; clear: () => void; destroy: () => void } {
  const points = new Map<number, PanoramaTouchPoint>();
  const zoom = panoramaTouchZoom(view, viewer, scene);
  let previous = performance.now();
  let moved = previous;
  let speed = { yaw: 0, pitch: 0 };
  const surface = (target: EventTarget | null): boolean =>
    target instanceof Element && Boolean(target.closest(".pnlm-dragfix")) && view.contains(target);
  const clear = (): void => {
    const identifiers = [...points.keys()];
    points.clear();
    speed = { yaw: 0, pitch: 0 };
    zoom.clear();
    for (const identifier of identifiers) if (view.hasPointerCapture?.(identifier)) view.releasePointerCapture(identifier);
    viewer.stopMovement();
    interact();
  };
  const updatePoint = (identifier: number, x: number, y: number): void => {
    const before = panoramaTouchGeometry(points.values());
    points.set(identifier, { x, y });
    const at = performance.now();
    const delta = movePanoramaTouch(view, viewer, scene(), before, panoramaTouchGeometry(points.values()));
    if (delta.ratio !== 1) zoom.move(delta.ratio);
    const frames = Math.max(1, (at - moved) * 0.06);
    speed = { yaw: delta.yaw / frames, pitch: delta.pitch / frames };
    moved = previous = at;
    interact();
  };
  const end = (identifier: number, cancelled: boolean): void => {
    if (!points.delete(identifier)) return;
    if (cancelled) zoom.clear();
    if (cancelled || points.size || performance.now() - moved > 150) speed = { yaw: 0, pitch: 0 };
    if (view.hasPointerCapture?.(identifier)) view.releasePointerCapture(identifier);
    previous = performance.now();
    interact();
  };
  const pointer = (event: PointerEvent): void => {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    if (event.type === "pointerdown") {
      if (!surface(event.target) || scene().control.lockedmouse === "1" || view.dataset.panoramaLoaded === "false") return;
      points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      zoom.clear();
      speed = { yaw: 0, pitch: 0 };
      moved = previous = performance.now();
      view.setPointerCapture(event.pointerId);
      view.focus({ preventScroll: true });
      viewer.stopMovement();
      interact();
    } else if (!points.has(event.pointerId)) return;
    else if (event.type === "pointermove") updatePoint(event.pointerId, event.clientX, event.clientY);
    else end(event.pointerId, event.type !== "pointerup");
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
  };
  const touch = (event: TouchEvent): void => {
    if (!surface(event.target) && !points.size) return;
    if (!("PointerEvent" in window) && scene().control.lockedmouse !== "1" && view.dataset.panoramaLoaded !== "false") {
      if (event.type === "touchstart") {
        for (const point of event.changedTouches) points.set(point.identifier, { x: point.clientX, y: point.clientY });
        zoom.clear();
        speed = { yaw: 0, pitch: 0 };
        moved = previous = performance.now();
        viewer.stopMovement();
        interact();
      } else if (event.type === "touchmove" && points.size) {
        const before = panoramaTouchGeometry(points.values());
        for (const point of event.touches) points.set(point.identifier, { x: point.clientX, y: point.clientY });
        const at = performance.now();
        const delta = movePanoramaTouch(view, viewer, scene(), before, panoramaTouchGeometry(points.values()));
        if (delta.ratio !== 1) zoom.move(delta.ratio);
        const frames = Math.max(1, (at - moved) * 0.06);
        speed = { yaw: delta.yaw / frames, pitch: delta.pitch / frames };
        moved = previous = at;
        interact();
      } else for (const point of event.changedTouches) end(point.identifier, event.type !== "touchend");
    }
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
  };
  const pointerEvents = ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"] as const;
  const touchEvents = ["touchstart", "touchmove", "touchend", "touchcancel"] as const;
  const interrupt = (event: Event): void => {
    const target = event.target;
    if (target instanceof Node && (view.contains(target) || view.closest(".panorama-standalone"))) clear();
  };
  const interruptEvents = ["mousedown", "keydown", "wheel"] as const;
  for (const event of pointerEvents) window.addEventListener(event, pointer, { capture: true, passive: false });
  for (const event of touchEvents) window.addEventListener(event, touch, { capture: true, passive: false });
  for (const event of interruptEvents) window.addEventListener(event, interrupt, true);
  window.addEventListener("blur", clear);
  viewer.on("scenechange", clear);
  return {
    update: (at) => {
      const frames = Math.max(0, Math.min(100, at - previous)) * 0.06;
      previous = at;
      zoom.update(frames);
      if (points.size || !frames) return;
      if (scene().control.simulatemass === "0") speed = { yaw: 0, pitch: 0 };
      if (Math.abs(speed.yaw) + Math.abs(speed.pitch) < 0.0001) return;
      const decay = 0.9 ** frames;
      const distance = (0.9 * (1 - decay)) / 0.1;
      viewer.setYaw(viewer.getYaw() + speed.yaw * distance, false);
      viewer.setPitch(viewer.getPitch() + speed.pitch * distance, false);
      speed = { yaw: speed.yaw * decay, pitch: speed.pitch * decay };
    },
    held: () => points.size > 0,
    clear,
    destroy: () => {
      clear();
      for (const event of pointerEvents) window.removeEventListener(event, pointer, true);
      for (const event of touchEvents) window.removeEventListener(event, touch, true);
      for (const event of interruptEvents) window.removeEventListener(event, interrupt, true);
      window.removeEventListener("blur", clear);
    },
  };
}
