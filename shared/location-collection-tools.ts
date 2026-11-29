import { latLng, polyline, type LeafletMouseEvent } from "leaflet";
import { collectionButton, collectionContent } from "./location-collection-content";
import { mountCollectionExports } from "./location-collection-export";
import { collectionBounds } from "./location-collection-engine";
import { mountCollectionFullscreen } from "./location-collection-fullscreen";
import { mountCollectionLayerTools } from "./location-collection-layers";
import { mountCollectionPrint } from "./location-collection-print";
import { mountCollectionSearch } from "./location-collection-search";
import type { CollectionMessages, CollectionRuntime, LocationCollection } from "./location-collection-types";

export function mountCollectionTools(
  container: HTMLElement,
  toolbar: HTMLElement,
  status: HTMLElement,
  runtime: CollectionRuntime,
  data: LocationCollection,
  messages: CollectionMessages,
  background: HTMLSelectElement,
): () => void {
  const { map } = runtime;
  const removeLayers = runtime.layers && mountCollectionLayerTools(toolbar, map, runtime.layers, messages, data.language);
  const removeSearch = mountCollectionSearch(toolbar, status, runtime, data, messages);
  collectionButton(messages.showAll, () => map.fitBounds(collectionBounds(data), { padding: [24, 24], maxZoom: 12 }), toolbar, "show-all");
  if (data.information?.length) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = messages.info;
    details.append(summary, collectionContent(data.information));
    toolbar.append(details);
  }
  const removeFullscreen = mountCollectionFullscreen(container, toolbar, messages.fullscreen);
  const removeExports = data.dataExport ? mountCollectionExports(toolbar, data, messages.download, runtime) : undefined;
  const removePrint = mountCollectionPrint(toolbar, runtime, data, background, messages);
  collectionButton(
    messages.locate,
    () => {
      status.textContent = messages.locating;
      map.locate({ setView: true, maxZoom: 14, watch: false });
    },
    toolbar,
    "locate",
  );
  const located = (): void => {
    status.textContent = "";
  };
  const unavailable = (): void => {
    status.textContent = messages.locationDenied;
  };
  map.on("locationfound", located);
  map.on("locationerror", unavailable);
  let measuring = false;
  const points: ReturnType<typeof latLng>[] = [];
  const line = polyline([], { color: "#b42318", weight: 3 }).addTo(map);
  const measure = collectionButton(
    messages.measure,
    () => {
      measuring = !measuring;
      measure.setAttribute("aria-pressed", String(measuring));
      container.classList.toggle("collection-measuring", measuring);
    },
    toolbar,
    "measure",
  );
  measure.setAttribute("aria-pressed", "false");
  const addPoint = (event: LeafletMouseEvent): void => {
    if (!measuring) return;
    points.push(event.latlng);
    line.setLatLngs(points);
    const length = points.reduce((sum, point, index) => sum + (index ? point.distanceTo(points[index - 1]) : 0), 0);
    status.textContent = new Intl.NumberFormat(data.language, { style: "unit", unit: "kilometer", maximumFractionDigits: 2 }).format(length / 1000);
  };
  map.on("click", addPoint);
  collectionButton(
    messages.clearMeasurement,
    () => {
      points.splice(0);
      line.setLatLngs([]);
      status.textContent = "";
    },
    toolbar,
    "clear-measurement",
  );
  return () => {
    removeLayers?.();
    removeExports?.();
    removePrint();
    removeFullscreen();
    removeSearch();
    map.stopLocate();
    map.off("locationfound", located);
    map.off("locationerror", unavailable);
    map.off("click", addPoint);
    line.remove();
    container.classList.remove("collection-measuring");
  };
}
