import "../website-contact";
const slider = document.querySelector<HTMLElement>("#slider0");
const slides = Array.from(document.querySelectorAll<HTMLElement>("#slider0 .slide"));
const controls = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-slide]"));
let current = 0;
let timer: ReturnType<typeof setInterval> | undefined;
function showSlide(index: number): void {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
  });
  controls.forEach((control, i) => control.setAttribute("aria-current", String(i === current)));
}
function stopRotation(): void {
  if (timer !== undefined) clearInterval(timer);
}
controls.forEach((control) => {
  control.addEventListener("click", () => {
    stopRotation();
    showSlide(Number(control.dataset.slide));
  });
});
slider?.addEventListener("click", stopRotation);
slider?.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  stopRotation();
  showSlide(current + (event.key === "ArrowRight" ? 1 : -1));
});
if (slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  timer = setInterval(() => showSlide(current + 1), 4000);
}
window.addEventListener("resize", () => {
  document.querySelector<HTMLDetailsElement>("#langmenu_container")?.removeAttribute("open");
});
