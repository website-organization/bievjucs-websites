import { control, divIcon, latLngBounds, map as createMap, marker, tileLayer } from "leaflet";
import "leaflet/dist/leaflet.css";
import { collectionContent } from "./location-collection-content";
import { collectionLayers } from "./location-collection-layers";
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
  if (
    [...address.searchParams.keys()].some((key) =>
      /^(?:apikey|token|accesstoken|key|appid|subscriptionkey|secret|clientsecret|signature)$/i.test(key.replace(/[-_]/g, "")),
    )
  ) {
    throw new Error("Kartenhintergrund darf keinen fremden API-Schlüssel verwenden");
  }
  if (!Number.isInteger(background.maximumZoom) || background.maximumZoom < 1 || background.maximumZoom > 22) {
    throw new Error("Kartenhintergrund besitzt keine begrenzte Zoomstufe");
  }
  if (!Number.isInteger(background.minimumZoom) || background.minimumZoom < 0 || background.minimumZoom > background.maximumZoom) {
    throw new Error("Kartenhintergrund besitzt keine gültige minimale Zoomstufe");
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
  failed: (recovered: boolean, name: string) => void,
  started: () => void = () => undefined,
): CollectionRuntime {
  const templates = data.backgrounds.map(backgroundTemplate);
  for (const entry of data.backgrounds) collectionContent(entry.attribution, false);
  const messages = collectionMessages(data.language);
  const map = createMap(element, { attributionControl: false, zoomControl: false }).setView([data.latitude, data.longitude], data.zoom);
  try {
    if (data.viewBounds) map.setMaxBounds(data.viewBounds);
    if (data.scale) control.scale().addTo(map);
    control.zoom({ zoomInTitle: messages.zoomIn, zoomOutTitle: messages.zoomOut }).addTo(map);
    let active: ReturnType<typeof tileLayer> | undefined;
    const chooseBackground = (): void => {
      const index = Number(background.value),
        entry = data.backgrounds[index];
      if (!entry) throw new Error("Unbekannter Kartenhintergrund");
      started();
      active?.remove();
      map.stop();
      map.setMinZoom(entry.minimumZoom);
      map.setMaxZoom(entry.maximumZoom);
      map.setView(map.getCenter(), Math.max(entry.minimumZoom, Math.min(entry.maximumZoom, map.getZoom())), { animate: false });
      active = tileLayer(templates[index], { minZoom: entry.minimumZoom, maxZoom: entry.maximumZoom, referrerPolicy: "origin" });
      const layer = active;
      layer.on("tileerror", () => {
        if (active !== layer) return;
        if (index !== 0) {
          background.value = "0";
          chooseBackground();
          failed(true, entry.name);
        } else failed(false, entry.name);
      });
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
    const layers = collectionLayers(map, data);
    for (const entry of data.locations) {
      const icon = document.createElement("span");
      icon.className = "collection-marker-point";
      icon.style.backgroundColor = entry.color;
      const point = marker([entry.latitude, entry.longitude], {
        title: entry.name,
        keyboard: true,
        bubblingMouseEvents: false,
        icon: divIcon({ className: "collection-marker-control", html: icon, iconSize: [44, 44], iconAnchor: [22, 22] }),
      });
      point.on("add", () => {
        point.getElement()?.setAttribute("aria-label", entry.name);
        point.getElement()?.setAttribute("data-collection-marker", entry.id);
      });
      const group = entry.layer ? layers.get(entry.layer)?.group : undefined;
      point.addTo(group ?? map);
      point.on("click", () => selected(entry));
      markers.set(entry.id, point);
    }
    const resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resize.observe(element);
    const select = (location: CollectionLocation): void => {
      if (location.layer) layers.get(location.layer)?.group.addTo(map);
      for (const [id, point] of markers) {
        point.getElement()?.classList.toggle("collection-marker-selected", id === location.id);
        point.setZIndexOffset(id === location.id ? 1000 : 0);
      }
      map.panTo([location.latitude, location.longitude], { animate: !matchMedia("(prefers-reduced-motion: reduce)").matches });
    };
    return {
      map,
      layers,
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
