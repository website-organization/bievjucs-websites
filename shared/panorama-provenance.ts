import type { PanoramaMessages, PanoramaTour } from "./panorama-types";
import { panoramaContentLinks } from "./panorama-content-links";
import { panoramaInformation } from "./panorama-information";

export function panoramaProvenance(
  container: HTMLElement,
  view: HTMLElement,
  navigation: HTMLElement,
  tour: PanoramaTour,
  messages: PanoramaMessages,
): () => void {
  const original = tour.provenance;
  if (!original || (!original.texts.length && !original.links.length)) return () => undefined;
  const content = document.createElement("div");
  for (const text of original.texts) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    content.append(paragraph);
  }
  panoramaContentLinks(content, original.links);
  const label = messages.provenance ?? original.texts[0] ?? original.links[0]?.text;
  if (!label) throw new Error("Panorama-Herkunft benötigt ihre ursprüngliche eindeutige Beschriftung");
  const dispose = panoramaInformation(container, navigation, { label, content }, messages, "provenance");
  const button = navigation.querySelector<HTMLButtonElement>('[data-panorama-action="provenance"]');
  if (!button) throw new Error("Panorama-Herkunft benötigt ihre sichtbare Bedienung");
  const open = (event: MouseEvent): void => {
    event.stopImmediatePropagation();
    if (event.ctrlKey) return;
    event.preventDefault();
    button.click();
  };
  view.addEventListener("contextmenu", open, true);
  return () => {
    view.removeEventListener("contextmenu", open, true);
    dispose();
  };
}
