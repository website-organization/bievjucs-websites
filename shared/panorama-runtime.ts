import { horizontalFov, originalFov, panoramaScene } from "./panorama-scenes";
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
): void {
  let width = view.clientWidth;
  let height = view.clientHeight;
  let previous = "";
  const update = (): void => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    const identity = [viewer.getScene(), viewer.getYaw().toFixed(3), viewer.getPitch().toFixed(3), viewer.getHfov().toFixed(3), width, height].join();
    if (identity === previous) return;
    previous = identity;
    container.dataset.panoramaScene = viewer.getScene();
    container.dataset.panoramaYaw = viewer.getYaw().toFixed(3);
    container.dataset.panoramaPitch = viewer.getPitch().toFixed(3);
    container.dataset.panoramaFov = originalFov(viewer.getHfov(), scene?.fov_mode ?? 0, width, height).toFixed(3);
    for (const item of navigation.querySelectorAll<HTMLButtonElement>("[data-panorama-scene]")) {
      item.setAttribute("aria-pressed", String(item.dataset.panoramaScene === viewer.getScene()));
    }
  };
  for (const event of ["scenechange", "zoomchange", "animatefinished", "mousedown", "mouseup", "touchend"]) viewer.on(event, update);
  viewer.on("scenechange", () => {
    container.dataset.panoramaReady = "false";
    status.textContent = messages.loading;
  });
  viewer.on("load", () => {
    container.dataset.panoramaReady = "true";
    status.textContent = tour.scenes.find((scene) => scene.url === viewer.getScene())?.label ?? "";
    update();
  });
  viewer.on("error", () => {
    container.dataset.panoramaReady = "false";
    status.textContent = messages.error;
  });
  const observer = new ResizeObserver(() => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!scene || view.clientWidth <= 0 || view.clientHeight <= 0) return;
    const mode = scene.fov_mode ?? 0;
    const fov = originalFov(viewer.getHfov(), mode, width, height);
    width = view.clientWidth;
    height = view.clientHeight;
    for (const entry of tour.scenes) viewer.addScene(entry.url, panoramaScene(entry, width, height));
    viewer.resize();
    viewer.setHfovBounds([horizontalFov(scene.camera.min.fov, mode, width, height), horizontalFov(scene.camera.max.fov, mode, width, height)]);
    viewer.setHfov(horizontalFov(fov, mode, width, height), false);
    update();
  });
  observer.observe(view);
  let animation = 0;
  const observeCamera = (): void => {
    update();
    animation = requestAnimationFrame(observeCamera);
  };
  animation = requestAnimationFrame(observeCamera);
  const destroy = viewer.destroy.bind(viewer);
  viewer.destroy = () => {
    cancelAnimationFrame(animation);
    observer.disconnect();
    destroy();
  };
}
