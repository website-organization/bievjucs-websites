import type { LocationContent } from "./location-collection-types";

const allowedTags = new Set(["p", "strong", "b", "em", "i", "h3", "h4", "ul", "ol", "li", "a", "span", "br", "hr"]);

export function locationAddress(value: string, image = false): string {
  if (!value || value.length > 4096 || [...value].some((character) => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127)) {
    throw new Error("Ungültige Kartenadresse");
  }
  const address = new URL(value, document.baseURI);
  const publicAddress = ["https:", "http:"].includes(address.protocol) && !address.username && !address.password;
  const contact = !image && ["mailto:", "tel:"].includes(address.protocol);
  if (!publicAddress && !contact) throw new Error("Ungültiges Kartenprotokoll");
  if (image && (address.origin !== location.origin || !/\.(?:png|jpe?g|webp|avif|gif|svgz?)$/i.test(address.pathname))) {
    throw new Error("Kartenbilder benötigen eine eigene vorbereitete Bilddatei");
  }
  return address.href;
}

export function collectionContent(content: LocationContent[], materialize = true): DocumentFragment {
  const fragment = document.createDocumentFragment();
  let count = 0;
  const append = (parent: Node, values: LocationContent[], depth: number): void => {
    if (!Array.isArray(values) || depth > 12) throw new Error("Karteninhalt überschreitet seine Strukturgrenze");
    for (const value of values) {
      if (++count > 10000) throw new Error("Karteninhalt überschreitet seine Inhaltsgrenze");
      if (value.kind === "text") {
        if (typeof value.text !== "string" || value.text.length > 32000) throw new Error("Ungültiger Standorttext");
        parent.appendChild(document.createTextNode(value.text));
      } else if (value.kind === "image") {
        if (![value.width, value.height].every((dimension) => Number.isInteger(dimension) && dimension > 0 && dimension <= 16384)) {
          throw new Error("Kartenbild besitzt keine geprüften Bildmaße");
        }
        const image = document.createElement("img");
        const address = locationAddress(value.url, true);
        if (materialize) image.src = address;
        image.alt = value.description;
        image.width = value.width;
        image.height = value.height;
        image.loading = "lazy";
        parent.appendChild(image);
      } else if (value.kind === "element" && allowedTags.has(value.tag)) {
        const element = document.createElement(value.tag);
        if (value.title !== undefined) {
          if (typeof value.title !== "string" || value.title.length > 2000) throw new Error("Ungültige Standortbeschriftung");
          element.title = value.title;
        }
        if (value.tag === "a") {
          if (!value.href) throw new Error("Standortverweis ohne ursprüngliches Ziel");
          element.setAttribute("href", locationAddress(value.href));
          element.setAttribute("rel", "noopener noreferrer");
          element.setAttribute("target", "_blank");
        } else if (value.href) throw new Error("Unerwartetes Ziel im Standortinhalt");
        append(element, value.children, depth + 1);
        parent.appendChild(element);
      } else throw new Error("Nicht unterstützter Standortinhalt");
    }
  };
  append(fragment, content, 0);
  return fragment;
}

export function collectionButton(label: string, action: () => void, parent: HTMLElement, identifier?: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  if (identifier) button.dataset.collectionAction = identifier;
  button.addEventListener("click", action);
  parent.append(button);
  return button;
}
