import type { InteractionImage } from "./site-interaction-types";

export function interactionAddress(value: string): string {
  const address = new URL(value, location.href);
  if (!["http:", "https:"].includes(address.protocol) || address.username || address.password) throw new Error("Ungültiges ursprüngliches Ziel");
  return address.href;
}

export function interactionImage(original: InteractionImage): HTMLImageElement {
  if (
    ![original.width, original.height, original.maxWidth, original.maxHeight].every(
      (side) => Number.isSafeInteger(side) && side > 0 && side <= 100000,
    )
  )
    throw new Error("Originalbild benötigt seine vollständigen tatsächlich belegten Maße");
  const src = interactionAddress(original.src);
  if (new URL(src).origin !== location.origin) throw new Error("Originalbild benötigt seine eigene vorbereitete Datei");
  const image = document.createElement("img");
  image.src = src;
  image.alt = original.alt;
  image.width = original.width;
  image.height = original.height;
  const limit = Math.min(original.maxWidth, (original.maxHeight * original.width) / original.height);
  image.style.width = `min(100%, ${String(limit)}px)`;
  image.style.height = "auto";
  return image;
}
