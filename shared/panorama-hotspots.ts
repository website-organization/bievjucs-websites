export function panoramaHotspot(element: HTMLElement, index: number, title: string): void {
  element.classList.add("pnlm-tooltip");
  const label = document.createElement("span");
  label.textContent = title;
  element.append(label);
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
