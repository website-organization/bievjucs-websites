import { control, divIcon, latLngBounds, map as createMap, marker, tileLayer } from "leaflet";
import "leaflet/dist/leaflet.css";
import { collectionContent } from "./location-collection-content";
import { collectionMessages } from "./location-collection-localization";
import type { CollectionBackground, CollectionLocation, CollectionRuntime, LocationCollection } from "./location-collection-types";

function backgroundTemplate(background: CollectionBackground): string {
  const address = new URL(
    background.template
      .replace(/\{[xyz]\}/g, "0")
      .replaceAll("{s}", "a")
      .replaceAll("{r}", ""),
  );
  if (address.protocol !== "https:" || address.username || address.password || address.port || address.hash) {
    throw new Error("Kartenhintergrund benötigt eine öffentliche HTTPS-Adresse");
  }
  if ([...address.searchParams.keys()].some((key) => /^(?:api[-_]?key|token|access_token|key)$/i.test(key))) {
    throw new Error("Kartenhintergrund darf keinen fremden API-Schlüssel verwenden");
  }
  if (!Number.isInteger(background.maximumZoom) || background.maximumZoom < 1 || background.maximumZoom > 22) {
    throw new Error("Kartenhintergrund besitzt keine begrenzte Zoomstufe");
  }
  return background.template;
}

export function collectionBounds(data: LocationCollection): ReturnType<typeof latLngBounds> {
  return latLngBounds(data.locations.map((entry) => [entry.latitude, entry.longitude]));
}

export function mountCollectionEngine(
  element: HTMLElement,
  credits: HTMLElement,
  background: HTMLSelectElement,
  data: LocationCollection,
  selected: (entry: CollectionLocation) => void,
  failed: () => void,
): CollectionRuntime {
  const templates = data.backgrounds.map(backgroundTemplate);
  for (const entry of data.backgrounds) collectionContent(entry.attribution, false);
  const messages = collectionMessages(data.language);
  const map = createMap(element, { attributionControl: false, zoomControl: false }).setView([data.latitude, data.longitude], data.zoom);
  try {
    control.zoom({ zoomInTitle: messages.zoomIn, zoomOutTitle: messages.zoomOut }).addTo(map);
    let active: ReturnType<typeof tileLayer> | undefined;
    const chooseBackground = (): void => {
      const index = Number(background.value),
        entry = data.backgrounds[index];
      if (!entry) throw new Error("Unbekannter Kartenhintergrund");
      active?.remove();
      active = tileLayer(templates[index], { maxZoom: entry.maximumZoom });
      active.on("tileerror", failed);
      active.addTo(map);
      credits.replaceChildren(collectionContent(entry.attribution));
      const library = document.createElement("a");
      library.href = "https://leafletjs.com/";
      library.textContent = "Leaflet";
      credits.append(document.createTextNode(" · "), library);
    };
    for (const [index, entry] of data.backgrounds.entries()) {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = entry.name;
      background.append(option);
    }
    chooseBackground();
    background.addEventListener("change", chooseBackground);
    const markers = new Map<string, ReturnType<typeof marker>>();
    for (const entry of data.locations) {
      const icon = document.createElement("span");
      icon.className = "collection-marker-point";
      icon.style.backgroundColor = entry.color;
      const point = marker([entry.latitude, entry.longitude], {
        title: entry.name,
        keyboard: true,
        bubblingMouseEvents: false,
        icon: divIcon({ className: "collection-marker-control", html: icon, iconSize: [44, 44], iconAnchor: [22, 22] }),
      }).addTo(map);
      point.getElement()?.setAttribute("aria-label", entry.name);
      point.on("click", () => selected(entry));
      markers.set(entry.id, point);
    }
    const resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resize.observe(element);
    const select = (location: CollectionLocation): void => {
      for (const [id, point] of markers) point.getElement()?.classList.toggle("collection-marker-selected", id === location.id);
      map.panTo([location.latitude, location.longitude], { animate: !matchMedia("(prefers-reduced-motion: reduce)").matches });
    };
    return {
      map,
      select,
      destroy: () => {
        resize.disconnect();
        background.removeEventListener("change", chooseBackground);
        map.remove();
      },
    };
  } catch (error) {
    map.remove();
    throw error;
  }
}
