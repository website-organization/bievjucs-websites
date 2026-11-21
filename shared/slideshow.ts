import "./slideshow.css";
import { interactionAddress, interactionImage } from "./site-interaction-image";
import type { SlideshowDefinition, SlideshowMessages } from "./site-interaction-types";

export function mountSlideshow(container: HTMLElement, definition: SlideshowDefinition, messages: SlideshowMessages): () => void {
  const slides = definition.slides;
  if (!slides.length || slides.length > 32 || new Set(slides.map((slide) => slide.id)).size !== slides.length)
    throw new Error("Bilderfolge benötigt ihre eindeutigen vollständigen Originalzustände");
  if (
    [messages.label, messages.gallery, messages.slide, messages.previous, messages.next, messages.pause, messages.play, messages.information].some(
      (value) => !value.trim(),
    )
  )
    throw new Error("Lokalisierte Bilderfolgen-Bedienung fehlt");
  const interval = definition.autoplayMilliseconds;
  if (!Number.isSafeInteger(definition.initialIndex) || definition.initialIndex < 0 || definition.initialIndex >= slides.length)
    throw new Error("Ursprüngliche Startposition der Bilderfolge fehlt");
  if (!Number.isSafeInteger(interval) || (interval !== 0 && (interval < 1500 || interval > 120000)))
    throw new Error("Automatischer Bildwechsel benötigt sein begrenztes ursprüngliches Intervall");
  const root = document.createElement("section");
  root.className = "source-slideshow";
  root.tabIndex = 0;
  root.setAttribute("aria-label", messages.label);
  root.setAttribute("aria-roledescription", messages.gallery);
  const panels = slides.map((slide, index) => {
    if (!slide.id.trim() || !slide.images.length || slide.images.length > 32) throw new Error("Ursprünglicher Bildzustand ist unvollständig");
    const panel = document.createElement("div");
    panel.className = "source-slideshow-panel";
    panel.dataset.sourceSlide = slide.id;
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", `${messages.slide} ${String(index + 1)} / ${String(slides.length)}`);
    for (const original of slide.images) {
      if (!original.alt.trim() || !original.information.trim() || original.information.length > 9600)
        throw new Error("Originalbild benötigt seine vollständige eigene Beschreibung und Besucherinformationen");
      const figure = document.createElement("figure");
      const image = interactionImage(original);
      if (original.href) {
        const link = document.createElement("a");
        link.href = interactionAddress(original.href);
        link.append(image);
        figure.append(link);
      } else figure.append(image);
      const information = document.createElement("details");
      const label = document.createElement("summary");
      label.textContent = messages.information;
      const text = document.createElement("p");
      text.textContent = original.information;
      information.append(label, text);
      figure.append(information);
      panel.append(figure);
    }
    root.append(panel);
    return panel;
  });
  const controls = document.createElement("div");
  controls.className = "source-slideshow-controls";
  const status = document.createElement("span");
  status.className = "source-slideshow-status";
  let current = 0;
  let playing = interval > 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const button = (label: string, action: () => void): HTMLButtonElement => {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", action);
    controls.append(element);
    return element;
  };
  const show = (index: number): void => {
    current = (index + slides.length) % slides.length;
    panels.forEach((panel, position) => {
      panel.hidden = position !== current;
    });
    indicators.forEach((indicator, position) => indicator.setAttribute("aria-pressed", String(position === current)));
    status.textContent = `${messages.slide} ${String(current + 1)} / ${String(slides.length)}`;
    status.setAttribute("aria-live", playing && !reduced.matches ? "off" : "polite");
    toggle.textContent = playing && !reduced.matches ? messages.pause : messages.play;
    toggle.disabled = reduced.matches;
    root.dataset.sourceSlideIndex = String(current);
  };
  const select = (index: number): void => {
    playing = false;
    show(index);
  };
  panels.forEach((panel) => panel.addEventListener("click", () => select(current)));
  const previous = button(messages.previous, () => select(current - 1));
  const next = button(messages.next, () => select(current + 1));
  const indicators = slides.map((_slide, index) => {
    const indicator = button(`${messages.slide} ${String(index + 1)}`, () => select(index));
    indicator.dataset.sourceSlideIndicator = String(index);
    return indicator;
  });
  const toggle = button(messages.pause, () => {
    playing = !playing;
    show(current);
  });
  controls.append(status);
  root.append(controls);
  if (slides.length === 1) controls.hidden = true;
  previous.disabled = next.disabled = slides.length === 1;
  const keydown = (event: KeyboardEvent): void => {
    const keys: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(keys[event.key]);
  };
  const motionChanged = (): void => show(current);
  root.addEventListener("keydown", keydown);
  reduced.addEventListener("change", motionChanged);
  const timer =
    slides.length > 1
      ? window.setInterval(() => {
          if (playing && !reduced.matches && !document.hidden && !root.matches(":hover, :focus-within")) show(current + 1);
        }, interval || 4000)
      : undefined;
  const initialContent = [...container.childNodes];
  container.replaceChildren(root);
  show(definition.initialIndex);
  return () => {
    window.clearInterval(timer);
    root.removeEventListener("keydown", keydown);
    reduced.removeEventListener("change", motionChanged);
    container.replaceChildren(...initialContent);
  };
}
