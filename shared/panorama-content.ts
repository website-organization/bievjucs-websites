import type { PanoramaInformation, PanoramaTour } from "./panorama-types";
import { panoramaImageBackground } from "./panorama-image-background";
import { panoramaContentLinks } from "./panorama-content-links";

export function preparedPanoramaInformation(tour: PanoramaTour, additional?: PanoramaInformation): PanoramaInformation | undefined {
  const original = tour.information;
  if (!original || (!original.texts.length && !original.images.length && !original.links?.length)) return additional;
  const content = additional?.content ?? document.createElement("div");
  const normalized = (value: string): string => value.normalize("NFKC").replace(/\s+/gu, " ").trim();
  for (const text of original.texts) {
    if (normalized(content.textContent ?? "").includes(normalized(text))) continue;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    content.append(paragraph);
  }
  for (const originalImage of original.images) {
    const url = new URL(originalImage.src, location.href);
    if (url.origin !== location.origin || !["http:", "https:"].includes(url.protocol))
      throw new Error("Panorama-Information benötigt ihre lokale Originalgrafik");
    if (![originalImage.width, originalImage.height].every((side) => Number.isSafeInteger(side) && side > 0))
      throw new Error("Panorama-Informationsgrafik benötigt ihre geprüften Bildmaße");
    let image = [...content.querySelectorAll("img")].find((candidate) => candidate.src === url.href);
    if (!image) {
      image = document.createElement("img");
      content.append(image);
    }
    image.src = url.href;
    image.alt = originalImage.label;
    image.width = originalImage.width;
    image.height = originalImage.height;
    image.style.width = `min(100%, ${String(originalImage.width)}px)`;
    image.style.height = "auto";
    panoramaImageBackground(image);
  }
  panoramaContentLinks(content, original.links ?? []);
  return { label: additional?.label ?? original.label, content };
}
