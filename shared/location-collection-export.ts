import type { CollectionLocation, LocationCollection } from "./location-collection-types";

const formats = {
  geojson: "application/geo+json",
  gpx: "application/gpx+xml",
  kml: "application/vnd.google-earth.kml+xml",
  csv: "text/csv",
  wkt: "text/plain",
};
type Format = keyof typeof formats;

function xmlExport(locations: CollectionLocation[], format: "gpx" | "kml"): string {
  const gpx = format === "gpx";
  const ns = gpx ? "http://www.topografix.com/GPX/1/1" : "http://www.opengis.net/kml/2.2";
  const output = document.implementation.createDocument(ns, format, null);
  const element = (parent: Element, tag: string, text?: string): Element => {
    const node = output.createElementNS(ns, tag);
    if (text !== undefined) node.textContent = text;
    return parent.appendChild(node);
  };
  const root = output.documentElement;
  if (gpx) {
    root.setAttribute("version", "1.1");
    root.setAttribute("creator", "Location map");
  }
  const group = gpx ? root : element(root, "Document");
  for (const entry of locations) {
    const point = element(group, gpx ? "wpt" : "Placemark");
    const coordinates = entry.original.geometry.coordinates;
    if (gpx) {
      point.setAttribute("lat", String(entry.latitude));
      point.setAttribute("lon", String(entry.longitude));
      if (coordinates.length === 3) element(point, "ele", String(coordinates[2]));
    }
    element(point, "name", entry.name);
    if (entry.original.properties.description) element(point, gpx ? "desc" : "description", entry.original.properties.description);
    if (!gpx) element(element(point, "Point"), "coordinates", coordinates.join(","));
  }
  return new XMLSerializer().serializeToString(output).replaceAll("\r", "&#13;");
}

function csvText(value: string): string {
  const text = /^\s*[=+@-]|^['\t\r\n]/u.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

function exportLocations(data: LocationCollection, format: Format): string {
  const locations = data.locations;
  if (format === "geojson") return JSON.stringify({ type: "FeatureCollection", features: locations.map((entry) => entry.original) });
  if (format === "wkt") {
    const points = locations.map(({ original: { geometry } }) => {
      const type = geometry.coordinates.length === 3 ? "POINT Z" : "POINT";
      return type + " (" + geometry.coordinates.join(" ") + ")";
    });
    return "GEOMETRYCOLLECTION (" + points.join(", ") + ")";
  }
  if (format === "csv") {
    return [
      "id,name,description,longitude,latitude,elevation",
      ...locations.map((p) => {
        const metadata = [csvText(p.id), csvText(p.name), csvText(p.original.properties.description ?? "")];
        return [...metadata, p.longitude, p.latitude, p.original.geometry.coordinates[2] ?? ""].join(",");
      }),
    ].join("\r\n");
  }
  return xmlExport(locations, format);
}

export function mountCollectionExports(parent: HTMLElement, data: LocationCollection, label: string): () => void {
  const menu = document.createElement("details");
  const title = document.createElement("summary");
  title.textContent = label;
  menu.className = "collection-exports";
  menu.append(title);
  const urls: string[] = [];
  const open = (): void => {
    if (!menu.open || urls.length) return;
    const list = document.createElement("ul");
    for (const format of Object.keys(formats) as Format[]) {
      const url = URL.createObjectURL(new Blob([exportLocations(data, format)], { type: formats[format] + ";charset=utf-8" }));
      urls.push(url);
      const link = document.createElement("a");
      link.download = data.id + "." + format;
      link.href = url;
      link.textContent = format === "geojson" ? "GeoJSON" : format.toUpperCase();
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
    }
    if (data.originalBackup) {
      const url = URL.createObjectURL(new Blob([data.originalBackup], { type: "application/json;charset=utf-8" }));
      urls.push(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = data.id + ".umap";
      const labels: Record<string, string> = {
        de: "Komplette Kartensicherung",
        en: "Full map backup",
        fr: "Sauvegarde complète de la carte",
        es: "Copia de seguridad completa del mapa",
        ru: "Полная резервная копия карты",
      };
      link.textContent = labels[data.language.toLowerCase().split("-")[0]] ?? "uMap (.umap)";
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
    }
    menu.append(list);
  };
  menu.addEventListener("toggle", open);
  parent.append(menu);
  return () => {
    menu.removeEventListener("toggle", open);
    for (const url of urls) URL.revokeObjectURL(url);
    menu.remove();
  };
}
