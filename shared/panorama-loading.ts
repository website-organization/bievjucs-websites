import "./panorama-loading.css";
import type { PanoramaMessages, PanoramaTour, PanoramaViewer } from "./panorama-types";

export function panoramaLoading(
  view: HTMLElement,
  viewer: PanoramaViewer,
  tour: PanoramaTour,
  messages: PanoramaMessages,
  startedAt: number,
): () => void {
  const panel = document.createElement("div");
  panel.className = "panorama-loading";
  const label = document.createElement("span");
  const progress = document.createElement("progress");
  progress.max = 100;
  progress.setAttribute("aria-label", messages.loading);
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = messages.close;
  close.setAttribute("aria-label", messages.close + " · " + messages.loading);
  close.addEventListener("click", () => {
    panel.hidden = true;
  });
  panel.append(label, progress, close);
  view.append(panel);
  let started = startedAt;
  let active = true;
  let faces = new Set<string>();
  const received = new Set<string>();
  const display = (percent: number): void => {
    progress.value = percent;
    label.textContent = messages.loading + " " + String(percent) + "%";
    view.dataset.panoramaDownloadPercent = String(percent);
  };
  const reset = (): void => {
    const scene = tour.scenes.find((entry) => entry.url === viewer.getScene());
    if (!scene) throw new Error("Panorama-Ladeanzeige benötigt die aktuelle Originalszene");
    faces = new Set(scene.faces.map((face) => new URL(face, location.href).href));
    received.clear();
    active = true;
    panel.hidden = false;
    display(0);
  };
  const observer =
    typeof PerformanceObserver === "function"
      ? new PerformanceObserver((list) => {
          if (!active) return;
          for (const entry of list.getEntries()) {
            if (!(entry instanceof PerformanceResourceTiming) || entry.startTime < started || !faces.has(entry.name)) continue;
            if (entry.initiatorType === "img" && entry.responseStatus >= 200 && entry.responseStatus < 400 && entry.decodedBodySize > 0)
              received.add(entry.name);
          }
          display(Math.min(99, Math.floor((100 * received.size) / faces.size)));
        })
      : undefined;
  reset();
  observer?.observe({ type: "resource", buffered: true });
  viewer.on("scenechange", () => {
    started = performance.now();
    reset();
  });
  viewer.on("load", () => {
    active = false;
    display(100);
    panel.hidden = true;
  });
  viewer.on("error", () => {
    active = false;
    progress.removeAttribute("value");
    panel.hidden = true;
  });
  return () => {
    active = false;
    observer?.disconnect();
    panel.remove();
  };
}
