export function setupMap(): void {
  const viewport = document.querySelector<HTMLElement>(".map-viewport");
  const plan = document.querySelector<HTMLElement>(".map-plan");
  if (!viewport || !plan) return;
  let scale = 1;
  let x = 0;
  let y = 0;
  let pointer: { x: number; y: number } | null = null;
  const draw = () => {
    x = Math.max(-200, Math.min(200, x));
    y = Math.max(-200, Math.min(200, y));
    plan.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  const zoom = (amount: number) => {
    scale = Math.max(0.7, Math.min(2.8, scale + amount));
    draw();
  };
  document.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach((button) => {
    button.addEventListener("click", () => zoom(button.dataset.zoom === "in" ? 0.2 : -0.2));
  });
  document.querySelector("[data-reset]")?.addEventListener("click", () => {
    scale = 1;
    x = 0;
    y = 0;
    draw();
  });
  viewport.addEventListener("pointerdown", (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!pointer) return;
    x += event.clientX - pointer.x;
    y += event.clientY - pointer.y;
    pointer = { x: event.clientX, y: event.clientY };
    draw();
  });
  viewport.addEventListener("pointerup", () => {
    pointer = null;
  });
  viewport.addEventListener("pointercancel", () => {
    pointer = null;
  });
  viewport.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      zoom(event.deltaY < 0 ? 0.1 : -0.1);
    },
    { passive: false },
  );
  viewport.addEventListener("keydown", (event) => {
    const shifts: Record<string, [number, number]> = {
      ArrowLeft: [20, 0],
      ArrowRight: [-20, 0],
      ArrowUp: [0, 20],
      ArrowDown: [0, -20],
    };
    if (!shifts[event.key]) return;
    event.preventDefault();
    x += shifts[event.key][0];
    y += shifts[event.key][1];
    draw();
  });
}
