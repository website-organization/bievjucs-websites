import "./panorama-hotspots.css";
import type { PanoramaHotspot } from "./panorama-types";

export function panoramaHotspot(element: HTMLElement, index: number, title: string, image?: PanoramaHotspot["image"]): void {
  element.classList.add("pnlm-tooltip");
  const label = document.createElement("span");
  label.textContent = title;
  element.append(label);
  if (image) {
    const source = new URL(image.src, location.href);
    if (source.origin !== location.origin || !["http:", "https:"].includes(source.protocol))
      throw new Error("Panorama-Hotspot benötigt seine lokale Originalgrafik");
    const graphic = document.createElement("img");
    graphic.src = source.href;
    graphic.alt = "";
    graphic.width = image.width;
    graphic.height = image.height;
    graphic.style.maxWidth = `${String(Math.min(40, image.width))}px`;
    graphic.style.maxHeight = `${String(Math.min(40, image.height))}px`;
    graphic.setAttribute("aria-hidden", "true");
    element.classList.add("panorama-hotspot-original");
    element.prepend(graphic);
  }
  element.dataset.panoramaHotspot = String(index);
  element.setAttribute("aria-label", title);
  element.setAttribute("role", "button");
  element.tabIndex = 0;
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      element.click();
    }
  });
  let startX = 0;
  let startY = 0;
  let moved = false;
  element.addEventListener(
    "touchstart",
    (event) => {
      const point = event.touches[0];
      if (!point) return;
      startX = point.clientX;
      startY = point.clientY;
      moved = false;
    },
    { passive: true },
  );
  element.addEventListener(
    "touchmove",
    (event) => {
      const point = event.touches[0];
      if (point && Math.hypot(point.clientX - startX, point.clientY - startY) > 8) moved = true;
    },
    { passive: true },
  );
  const activate = element.ontouchend;
  element.ontouchend = (event) => {
    if (moved) event.preventDefault();
    else activate?.call(element, event);
  };
}
