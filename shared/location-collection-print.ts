import { collectionButton } from "./location-collection-content";
import { prepareCollectionPaper } from "./location-collection-print-page";
import type { CollectionMessages, CollectionRuntime, LocationCollection } from "./location-collection-types";

const captions: Record<string, [string, string, string, string, string, string, string]> = {
  de: [
    "Papierformat",
    "Ausrichtung",
    "Hochformat",
    "Querformat",
    "Kartenausschnitt",
    "Druckansicht wird geladen …",
    "Druckansicht konnte nicht geladen werden.",
  ],
  en: ["Paper size", "Orientation", "Portrait", "Landscape", "Map extent", "Loading print view …", "The print view could not be loaded."],
  fr: [
    "Format du papier",
    "Orientation",
    "Portrait",
    "Paysage",
    "Étendue de la carte",
    "Chargement de la carte …",
    "Impossible de charger la carte à imprimer.",
  ],
  es: [
    "Tamaño del papel",
    "Orientación",
    "Vertical",
    "Horizontal",
    "Extensión del mapa",
    "Cargando la vista de impresión …",
    "No se pudo cargar la vista.",
  ],
  ru: [
    "Размер бумаги",
    "Ориентация",
    "Книжная",
    "Альбомная",
    "Область карты",
    "Загрузка карты для печати …",
    "Не удалось загрузить карту для печати.",
  ],
};

function printSelect(container: HTMLElement, name: string, options: [string, string][]): HTMLSelectElement {
  const label = document.createElement("label");
  label.append(name);
  const value = document.createElement("select");
  for (const [id, title] of options) value.add(new Option(title, id));
  label.append(value);
  container.append(label);
  return value;
}

export function mountCollectionPrint(
  toolbar: HTMLElement,
  runtime: CollectionRuntime,
  data: LocationCollection,
  background: HTMLSelectElement,
  messages: CollectionMessages,
): () => void {
  const text = captions[data.language.toLowerCase().split("-")[0]];
  const details = document.createElement("details");
  details.className = "collection-print";
  const summary = document.createElement("summary");
  summary.textContent = messages.print;
  details.append(summary);
  const paper = printSelect(details, text[0], [
    ["A4", "A4"],
    ["letter", "US Letter"],
  ]);
  const orientation = printSelect(details, text[1], [
    ["landscape", text[3]],
    ["portrait", text[2]],
  ]);
  const scaleLabel = document.createElement("label");
  const scale = document.createElement("input");
  scale.type = "range";
  scale.min = "50";
  scale.max = "150";
  scale.value = "100";
  const percentage = document.createElement("span");
  const showScale = (): void => {
    percentage.textContent = scale.value + " %";
    scale.setAttribute("aria-valuetext", percentage.textContent);
  };
  showScale();
  scale.addEventListener("input", showScale);
  scaleLabel.append(text[4], scale, percentage);
  details.append(scaleLabel);
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  let frame: HTMLIFrameElement | undefined;
  const print = async (): Promise<void> => {
    frame?.remove();
    const next = document.createElement("iframe");
    next.className = "collection-print-frame";
    next.title = messages.print;
    next.tabIndex = -1;
    next.setAttribute("aria-hidden", "true");
    frame = next;
    document.body.append(next);
    submit.disabled = true;
    status.textContent = text[5];
    try {
      await prepareCollectionPaper(
        next,
        runtime,
        data,
        data.backgrounds[Number(background.value)],
        paper.value,
        orientation.value,
        scale.valueAsNumber,
      );
      if (frame !== next) return;
      status.textContent = "";
      next.contentWindow?.print();
    } catch {
      if (frame !== next) return;
      status.textContent = text[6];
      next.remove();
      frame = undefined;
    } finally {
      submit.disabled = false;
    }
  };
  const submit = collectionButton(messages.print, () => void print(), details, "print");
  details.append(status);
  toolbar.append(details);
  return () => {
    frame?.remove();
    frame = undefined;
    details.remove();
  };
}
