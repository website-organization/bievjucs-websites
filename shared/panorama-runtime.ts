import { horizontalFov, originalFov, panoramaFovBounds, panoramaScene } from "./panorama-scenes";
import { panoramaMotion } from "./panorama-motion";
import { panoramaPitchBounds } from "./panorama-pitch";
import { panoramaYawBounds } from "./panorama-yaw";
import type { panoramaPlayback } from "./panorama-playback";
import type { PanoramaMessages, PanoramaTour, PanoramaViewer } from "./panorama-types";

export function changePanoramaZoom(viewer: PanoramaViewer, view: HTMLElement, tour: PanoramaTour, amount: number): void {
  const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
  if (!scene) return;
  const mode = scene.fov_mode ?? 0;
  const current = originalFov(viewer.getHfov(), mode, view.clientWidth, view.clientHeight);
  viewer.setHfov(horizontalFov(current + amount, mode, view.clientWidth, view.clientHeight), false);
}

export function bindPanorama(
  container: HTMLElement,
  view: HTMLElement,
  navigation: HTMLElement,
  status: HTMLElement,
  viewer: PanoramaViewer,
  tour: PanoramaTour,
  messages: PanoramaMessages,
  playback?: ReturnType<typeof panoramaPlayback>,
): void {
  let width = view.clientWidth;
  let height = view.clientHeight;
  const initial = tour.scenes.find((entry) => entry.url === viewer.getScene());
  if (!initial) throw new Error("Panorama besitzt keine eindeutige aktive Originalszene");
  let fov = initial.camera.start.fov;
  let resizing = false;
  let previous = "";
  view.dataset.panoramaLoaded = "false";
  const motion = panoramaMotion(view, navigation, viewer, tour, messages, playback);
  const synchronizePitch = (): void => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!scene || view.clientWidth <= 0 || view.clientHeight <= 0) return;
    Object.assign(viewer.getConfig(), panoramaPitchBounds(scene, viewer.getHfov(), view.clientWidth, view.clientHeight));
    const bounds = panoramaYawBounds(scene, viewer.getHfov(), viewer.getPitch(), view.clientWidth, view.clientHeight);
    Object.assign(viewer.getConfig(), bounds);
    if (scene.camera.max.pan - scene.camera.min.pan < 360) {
      const center = (bounds.minYaw + bounds.maxYaw) / 2;
      const span = Math.max(0, (bounds.maxYaw - bounds.minYaw - viewer.getHfov()) / 2);
      const yaw = Math.max(center - span, Math.min(center + span, viewer.getYaw()));
      if (Math.abs(yaw - viewer.getYaw()) > 0.0001) viewer.setYaw(yaw, false);
    }
  };
  for (const event of ["zoomchange", "scenechange", "load"]) viewer.on(event, synchronizePitch);
  synchronizePitch();
  const update = (): void => {
    if (resizing || view.clientWidth !== width || view.clientHeight !== height) return;
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    const identity = [viewer.getScene(), viewer.getYaw().toFixed(3), viewer.getPitch().toFixed(3), viewer.getHfov().toFixed(3), width, height].join();
    if (identity === previous) return;
    previous = identity;
    container.dataset.panoramaScene = viewer.getScene();
    container.dataset.panoramaYaw = viewer.getYaw().toFixed(3);
    container.dataset.panoramaPitch = viewer.getPitch().toFixed(3);
    fov = originalFov(viewer.getHfov(), scene?.fov_mode ?? 0, width, height);
    container.dataset.panoramaFov = fov.toFixed(3);
    for (const item of navigation.querySelectorAll<HTMLButtonElement>("[data-panorama-scene]")) {
      item.setAttribute("aria-pressed", String(item.dataset.panoramaScene === viewer.getScene()));
    }
  };
  for (const event of ["scenechange", "zoomchange", "animatefinished", "mousedown", "mouseup", "touchend"]) viewer.on(event, update);
  viewer.on("scenechange", () => {
    fov = tour.scenes.find((entry) => entry.url === viewer.getScene())?.camera.start.fov ?? fov;
    container.dataset.panoramaReady = "false";
    view.dataset.panoramaLoaded = "false";
    for (const name of ["panoramaStartScene", "panoramaStartYaw", "panoramaStartPitch", "panoramaStartFov"]) delete container.dataset[name];
    status.textContent = messages.loading;
  });
  viewer.on("load", () => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!scene) throw new Error("Geladener Rundgang besitzt keine ursprüngliche Szenenzuordnung");
    container.dataset.panoramaStartScene = viewer.getScene();
    container.dataset.panoramaStartYaw = viewer.getYaw().toFixed(3);
    container.dataset.panoramaStartPitch = viewer.getPitch().toFixed(3);
    container.dataset.panoramaStartFov = originalFov(viewer.getHfov(), scene.fov_mode ?? 0, view.clientWidth, view.clientHeight).toFixed(3);
    container.dataset.panoramaReady = "true";
    view.dataset.panoramaLoaded = "true";
    status.textContent = tour.scenes.find((scene) => scene.url === viewer.getScene())?.label ?? "";
    update();
  });
  viewer.on("error", () => {
    container.dataset.panoramaReady = "false";
    view.dataset.panoramaLoaded = "false";
    status.textContent = messages.error;
  });
  const observer = new ResizeObserver(() => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!scene || view.clientWidth <= 0 || view.clientHeight <= 0) return;
    const mode = scene.fov_mode ?? 0;
    resizing = true;
    width = view.clientWidth;
    height = view.clientHeight;
    for (const entry of tour.scenes) viewer.addScene(entry.url, panoramaScene(entry, width, height));
    viewer.resize();
    const bounds = panoramaFovBounds(scene, width, height);
    viewer.setHfovBounds([bounds.min, bounds.max]);
    viewer.setHfov(horizontalFov(fov, mode, width, height), false);
    resizing = false;
    update();
  });
  observer.observe(view);
  let animation = 0;
  const observeCamera = (at: number): void => {
    synchronizePitch();
    motion.update(at);
    update();
    animation = requestAnimationFrame(observeCamera);
  };
  animation = requestAnimationFrame(observeCamera);
  const destroy = viewer.destroy.bind(viewer);
  viewer.destroy = () => {
    cancelAnimationFrame(animation);
    motion.destroy();
    observer.disconnect();
    destroy();
  };
}
