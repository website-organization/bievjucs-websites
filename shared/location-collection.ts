import { collectionButton } from "./location-collection-content";
import { collectionDetail } from "./location-collection-detail";
import { collectionFallbackMessage } from "./location-collection-feedback";
import { mountCollectionEngine } from "./location-collection-engine";
import { collectionMessages } from "./location-collection-localization";
import { mountCollectionTools } from "./location-collection-tools";
import type { CollectionLocation, CollectionRuntime, LocationCollection } from "./location-collection-types";
import { validateCollection } from "./location-collection-validation";
import "./location-collection.css";
import "./location-collection-layout.css";

export function mountLocationCollection(container: HTMLElement, data: LocationCollection): () => void {
  validateCollection(data);
  const messages = collectionMessages(data.language);
  const previousLanguage = container.getAttribute("lang");
  container.lang = data.language;
  container.classList.add("location-collection");
  container.setAttribute("role", "region");
  container.setAttribute("aria-label", data.title);
  const heading = document.createElement("h2");
  heading.textContent = data.title;
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.className = "collection-status";
  const layout = document.createElement("div");
  layout.className = "collection-layout";
  const locations = document.createElement("details"),
    summary = document.createElement("summary");
  const desktop = matchMedia("(min-width: 900px)");
  locations.open = desktop.matches;
  summary.textContent = messages.locations + " (" + String(data.locations.length) + ")";
  const filter = document.createElement("input");
  filter.type = "search";
  filter.setAttribute("aria-label", messages.filter);
  filter.placeholder = messages.filter;
  const list = document.createElement("ul");
  list.className = "collection-location-list";
  locations.append(summary, filter, list);
  const stage = document.createElement("div");
  stage.className = "collection-stage";
  const placeholder = document.createElement("div"),
    notice = document.createElement("p");
  placeholder.className = "collection-placeholder";
  notice.textContent = messages.privacy;
  placeholder.append(notice);
  const toolbar = document.createElement("div"),
    canvas = document.createElement("div"),
    credits = document.createElement("p");
  toolbar.className = "collection-toolbar";
  canvas.className = "collection-canvas";
  canvas.setAttribute("aria-label", data.title);
  canvas.hidden = toolbar.hidden = true;
  credits.className = "collection-credits";
  const backgroundLabel = document.createElement("label"),
    background = document.createElement("select");
  backgroundLabel.append(document.createTextNode(messages.background), background);
  toolbar.append(backgroundLabel);
  const detail = document.createElement("section");
  detail.className = "collection-detail";
  detail.hidden = true;
  detail.tabIndex = -1;
  const buttons = new Map<string, HTMLButtonElement>();
  let runtime: CollectionRuntime | undefined, removeTools: (() => void) | undefined;
  const choose = (entry: CollectionLocation): void => {
    collectionDetail(detail, entry, messages, () => {
      detail.hidden = true;
      buttons.get(entry.id)?.focus();
    });
    for (const [id, button] of buttons) button.setAttribute("aria-pressed", String(id === entry.id));
    runtime?.select(entry);
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ block: "nearest" });
  };
  for (const entry of data.locations) {
    const item = document.createElement("li");
    const button = collectionButton(entry.name, () => choose(entry), item);
    button.dataset.collectionLocation = entry.id;
    button.setAttribute("aria-pressed", "false");
    buttons.set(entry.id, button);
    list.append(item);
  }
  const filterLocations = (): void => {
    const query = filter.value.toLocaleLowerCase(data.language).trim();
    for (const entry of data.locations) {
      const button = buttons.get(entry.id);
      if (button?.parentElement) button.parentElement.hidden = !entry.name.toLocaleLowerCase(data.language).includes(query);
    }
  };
  filter.addEventListener("input", filterLocations);
  collectionButton(
    messages.load,
    () => {
      if (runtime) return;
      canvas.hidden = toolbar.hidden = false;
      try {
        const fallback = collectionFallbackMessage(data.language);
        runtime = mountCollectionEngine(
          canvas,
          credits,
          background,
          data,
          choose,
          (recovered, name) => {
            status.textContent = (recovered ? fallback : messages.mapError) + " (" + name + ")";
          },
          () => {
            if ([messages.mapError, fallback].some((message) => status.textContent?.startsWith(message))) status.textContent = "";
          },
        );
        removeTools = mountCollectionTools(container, toolbar, status, runtime, data, messages, background);
        placeholder.hidden = true;
      } catch (error) {
        runtime?.destroy();
        runtime = undefined;
        canvas.hidden = toolbar.hidden = true;
        status.textContent = messages.mapError;
        throw error;
      }
    },
    placeholder,
    "load",
  );
  stage.append(placeholder, toolbar, canvas, credits, detail);
  layout.append(locations, stage);
  container.append(heading, status, layout);
  const resize = (): void => {
    locations.open = desktop.matches;
  };
  desktop.addEventListener("change", resize);
  return () => {
    removeTools?.();
    runtime?.destroy();
    desktop.removeEventListener("change", resize);
    filter.removeEventListener("input", filterLocations);
    heading.remove();
    status.remove();
    layout.remove();
    if (previousLanguage === null) container.removeAttribute("lang");
    else container.lang = previousLanguage;
    container.classList.remove("location-collection");
    container.removeAttribute("role");
    container.removeAttribute("aria-label");
  };
}
