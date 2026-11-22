import { featureGroup, type Map as LeafletMap } from "leaflet";
import type { CollectionMessages, LocationCollection } from "./location-collection-types";
import { collectionButton } from "./location-collection-content";

export function collectionLayers(map: LeafletMap, data: LocationCollection) {
  return new Map(
    (data.layers ?? []).map((definition) => {
      const group = featureGroup();
      if (definition.visible) group.addTo(map);
      return [definition.id, { ...definition, group }] as const;
    }),
  );
}

export function mountCollectionLayerTools(
  parent: HTMLElement,
  map: LeafletMap,
  layers: ReturnType<typeof collectionLayers>,
  messages: CollectionMessages,
  language: string,
): () => void {
  const labels: Record<string, string> = { de: "Kartenebenen", en: "Map layers", fr: "Calques", es: "Capas del mapa", ru: "Слои карты" };
  const fieldset = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = labels[language.toLowerCase().split("-")[0]] ?? labels.en;
  fieldset.append(legend);
  const cleanups: (() => void)[] = [];
  for (const [id, layer] of layers) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.dataset.collectionLayer = id;
    const sync = (): void => {
      input.checked = map.hasLayer(layer.group);
    };
    sync();
    layer.group.on("add remove", sync);
    cleanups.push(() => layer.group.off("add remove", sync));
    input.addEventListener("change", () => {
      if (input.checked) layer.group.addTo(map);
      else layer.group.remove();
    });
    label.append(input, document.createTextNode(layer.name));
    fieldset.append(label);
    const fit = collectionButton(
      messages.showAll + " · " + layer.name,
      () => {
        const bounds = layer.group.getBounds();
        if (!bounds.isValid()) return;
        layer.group.addTo(map);
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 12 });
      },
      fieldset,
    );
    fit.dataset.collectionLayerZoom = id;
    fit.disabled = !layer.group.getBounds().isValid();
  }
  if (layers.size) parent.append(fieldset);
  return () => {
    for (const cleanup of cleanups) cleanup();
    fieldset.remove();
  };
}
