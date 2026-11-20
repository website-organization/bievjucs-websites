import { horizontalFov, originalFov } from "./panorama-scenes";
import { panoramaKeyboard } from "./panorama-keyboard";
import { panoramaPlayback } from "./panorama-playback";
import { panoramaYawBounds } from "./panorama-yaw";
import { panoramaTouch } from "./panorama-touch";
import { panoramaModalMotion } from "./panorama-modal-motion";
import type { PanoramaMessages, PanoramaScene, PanoramaTour, PanoramaViewer } from "./panorama-types";
function setting(value: string | undefined, fallback: number): number {
  const result = value === undefined ? fallback : Number(value);
  if (!Number.isFinite(result)) throw new Error("Panorama besitzt einen ungültigen ursprünglichen Bewegungsparameter");
  return result;
}
export function panoramaMotion(
  view: HTMLElement,
  navigation: HTMLElement,
  viewer: PanoramaViewer,
  tour: PanoramaTour,
  messages?: PanoramaMessages,
  playback = panoramaPlayback(view, navigation, messages),
): { update: (at: number) => void; destroy: () => void } {
  let previous = performance.now();
  let interaction = Number.NEGATIVE_INFINITY;
  const pointers = new Set<number>();
  let velocity = 0;
  let direction = 1;
  const scene = (): PanoramaScene => {
    const current = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!current) throw new Error("Panoramabewegung besitzt keine aktuelle Originalszene");
    return current;
  };
  const interact = (): void => {
    interaction = performance.now();
  };
  const keyboard = panoramaKeyboard(view, navigation, interact, () => scene().control.lockedkeyboard !== "1");
  const touch = panoramaTouch(view, viewer, scene, () => {
    velocity = 0;
    interact();
  });
  const zoom = (current: PanoramaScene, amount: number): void => {
    const mode = current.fov_mode ?? 0;
    const fov = originalFov(viewer.getHfov(), mode, view.clientWidth, view.clientHeight);
    const next = fov * Math.exp((amount / 90) * Math.cos((fov * Math.PI) / 360));
    const bounded = Math.max(current.camera.min.fov, Math.min(current.camera.max.fov, next));
    viewer.setHfov(horizontalFov(bounded, mode, view.clientWidth, view.clientHeight), false);
  };
  const begin = (event: PointerEvent): void => {
    pointers.add(event.pointerId);
    velocity = 0;
    interaction = performance.now();
  };
  const end = (event: PointerEvent): void => {
    if (!pointers.delete(event.pointerId)) return;
    interaction = performance.now();
  };
  const blur = (): void => {
    pointers.clear();
    keyboard.clear();
    touch.clear();
    view.dispatchEvent(new FocusEvent("blur"));
    viewer.stopMovement();
    velocity = 0;
    interaction = performance.now();
  };
  const modal = panoramaModalMotion(view, viewer, blur);
  const wheel = (event: WheelEvent): void => {
    const current = scene();
    if (current.control.lockedwheel === "1" || event.deltaY === 0) return;
    event.preventDefault();
    interaction = performance.now();
    viewer.stopMovement();
    const invert = current.control.invertwheel === "1" ? 1 : -1;
    velocity = Math.sign(event.deltaY) * invert * setting(current.control.speedwheel, 1);
    zoom(current, velocity);
    if (current.control.simulatemass === "0") velocity = 0;
    previous = performance.now();
  };
  for (const target of [view, navigation]) target.addEventListener("pointerdown", begin);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  window.addEventListener("blur", blur);
  view.addEventListener("wheel", wheel, { passive: false });
  viewer.on("scenechange", () => {
    velocity = 0;
    direction = 1;
    interaction = pointers.size || keyboard.held() ? performance.now() : Number.NEGATIVE_INFINITY;
  });
  return {
    update: (at) => {
      const elapsed = Math.max(0, Math.min(at - previous, 100));
      previous = at;
      if (modal.blocked()) return;
      touch.update(at);
      const current = scene();
      if (keyboard.zoom() && current.control.lockedkeyboard !== "1" && elapsed > 0) {
        velocity = keyboard.zoom();
        zoom(current, velocity * elapsed * 0.06);
      } else if (!pointers.size && !keyboard.held() && Math.abs(velocity) > 0.0001 && elapsed > 0) {
        const frames = elapsed * 0.06;
        if (current.control.simulatemass === "0") velocity = 0;
        else {
          const decay = 0.9 ** frames;
          zoom(current, (velocity * (0.9 * (1 - decay))) / 0.1);
          velocity *= decay;
        }
      }
      const speed = setting(current.autorotate.speed, 0);
      const delay = setting(current.autorotate.delay, 5) * 1000;
      if (
        !speed ||
        playback.paused() ||
        pointers.size ||
        touch.held() ||
        keyboard.held() ||
        at - interaction < delay ||
        view.dataset.panoramaLoaded === "false"
      )
        return;
      let yaw = viewer.getYaw() + direction * speed * elapsed * 0.06;
      if (current.camera.max.pan - current.camera.min.pan < 360) {
        const bounds = panoramaYawBounds(current, viewer.getHfov(), viewer.getPitch(), view.clientWidth, view.clientHeight);
        const minimum = bounds.minYaw + viewer.getHfov() / 2;
        const maximum = bounds.maxYaw - viewer.getHfov() / 2;
        if (minimum < maximum && (yaw < minimum || yaw > maximum)) {
          yaw = Math.max(minimum, Math.min(maximum, yaw));
          direction *= -1;
        }
      }
      viewer.setYaw(yaw, false);
      const horizon = setting(current.autorotate.returntohorizon, 0);
      if (horizon > 0) {
        const factor = Math.max(0, 1 - horizon / 100) ** (elapsed * 0.06);
        viewer.setPitch(viewer.getPitch() * factor, false);
        const mode = current.fov_mode ?? 0;
        const start = horizontalFov(current.camera.start.fov, mode, view.clientWidth, view.clientHeight);
        viewer.setHfov(start + (viewer.getHfov() - start) * factor, false);
      }
    },
    destroy: () => {
      for (const target of [view, navigation]) target.removeEventListener("pointerdown", begin);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("blur", blur);
      view.removeEventListener("wheel", wheel);
      modal.destroy();
      keyboard.destroy();
      touch.destroy();
      playback.destroy();
    },
  };
}
