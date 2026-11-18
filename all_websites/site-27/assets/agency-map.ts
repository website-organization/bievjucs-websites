const viewport = document.querySelector<HTMLElement>(".map-viewport");
const drawing = document.querySelector<SVGGElement>("#map-drawing");
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let pointer: number | null = null;
let lastX = 0;
let lastY = 0;
function renderMap(): void {
  drawing?.setAttribute("transform", `translate(${offsetX} ${offsetY}) scale(${scale})`);
}
function zoomMap(direction: number): void {
  const next = Math.min(6, Math.max(1, scale * (direction > 0 ? 1.25 : 0.8)));
  const ratio = next / scale;
  offsetX = 500 - (500 - offsetX) * ratio;
  offsetY = 250 - (250 - offsetY) * ratio;
  scale = next;
  if (scale === 1) {
    offsetX = 0;
    offsetY = 0;
  }
  renderMap();
}
document.querySelectorAll<HTMLButtonElement>("[data-map-zoom]").forEach((button) => {
  button.addEventListener("click", () => zoomMap(Number(button.dataset.mapZoom)));
});
viewport?.addEventListener(
  "wheel",
  (event: WheelEvent) => {
    event.preventDefault();
    zoomMap(event.deltaY < 0 ? 1 : -1);
  },
  { passive: false },
);
viewport?.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "+" || event.key === "=") zoomMap(1);
  else if (event.key === "-") zoomMap(-1);
  else if (event.key === "ArrowLeft") offsetX += 25;
  else if (event.key === "ArrowRight") offsetX -= 25;
  else if (event.key === "ArrowUp") offsetY += 25;
  else if (event.key === "ArrowDown") offsetY -= 25;
  else return;
  event.preventDefault();
  renderMap();
});
viewport?.addEventListener("pointerdown", (event: PointerEvent) => {
  if (event.button !== 0) return;
  pointer = event.pointerId;
  lastX = event.clientX;
  lastY = event.clientY;
  viewport.setPointerCapture(event.pointerId);
});
viewport?.addEventListener("pointermove", (event: PointerEvent) => {
  if (pointer !== event.pointerId) return;
  const bounds = viewport.getBoundingClientRect();
  const unit = Math.max(1000 / bounds.width, 500 / bounds.height);
  offsetX += (event.clientX - lastX) * unit;
  offsetY += (event.clientY - lastY) * unit;
  lastX = event.clientX;
  lastY = event.clientY;
  renderMap();
});
viewport?.addEventListener("pointerup", () => {
  pointer = null;
});
viewport?.addEventListener("pointercancel", () => {
  pointer = null;
});
