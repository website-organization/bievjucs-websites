import { Browser, LatLng, Marker, Polyline, Util, point, type Map as LeafletMap } from "leaflet";
import type { CollectionBackground } from "./location-collection-types";

const namespace = "http://www.w3.org/2000/svg";

export async function renderCollectionPaper(
  viewport: HTMLElement,
  map: LeafletMap,
  background: CollectionBackground,
  percentage: number,
): Promise<void> {
  const doc = viewport.ownerDocument;
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;
  if (!width || !height) throw new Error("Leere Druckfläche");
  const span = (map.getSize().x * percentage) / 100;
  const initialZoom = map.getZoom();
  const zoom = Math.min(background.maximumZoom, Math.max(background.minimumZoom, Math.floor(map.getScaleZoom((width * 2) / span, initialZoom))));
  const sceneWidth = span * map.getZoomScale(zoom, initialZoom);
  const sceneHeight = (sceneWidth * height) / width;
  const center = map.project(map.getCenter(), zoom);
  const origin = center.subtract(point(sceneWidth, sceneHeight).divideBy(2));
  const scale = width / sceneWidth;
  const world = 2 ** zoom;
  const images: HTMLImageElement[] = [];
  for (let y = Math.max(0, Math.floor(origin.y / 256)); y < Math.min(world, Math.ceil((origin.y + sceneHeight) / 256)); y++) {
    for (let x = Math.floor(origin.x / 256); x < Math.ceil((origin.x + sceneWidth) / 256); x++) {
      const wrapped = ((x % world) + world) % world;
      const img = doc.createElement("img");
      img.alt = "";
      img.referrerPolicy = "origin";
      img.style.left = String((x * 256 - origin.x) * scale) + "px";
      img.style.top = String((y * 256 - origin.y) * scale) + "px";
      img.style.width = img.style.height = String(256 * scale) + "px";
      img.src = Util.template(background.template, { x: wrapped, y, z: zoom, s: "abc"[(wrapped + y) % 3], r: Browser.retina ? "@2x" : "" });
      images.push(img);
      viewport.append(img);
    }
  }
  const overlay = doc.createElementNS(namespace, "svg");
  overlay.setAttribute("viewBox", `0 0 ${String(width)} ${String(height)}`);
  const position = (location: LatLng) => map.project(location, zoom).subtract(origin).multiplyBy(scale);
  map.eachLayer((layer) => {
    if (layer instanceof Polyline) {
      const points = layer.getLatLngs();
      if (!points.every((location): location is LatLng => location instanceof LatLng)) return;
      const line = doc.createElementNS(namespace, "polyline");
      line.setAttribute(
        "points",
        points
          .map((location) => position(location))
          .map((p) => `${String(p.x)},${String(p.y)}`)
          .join(" "),
      );
      line.setAttribute("stroke", layer.options.color ?? "#b42318");
      line.setAttribute("stroke-width", String(layer.options.weight ?? 3));
      line.setAttribute("fill", "none");
      overlay.append(line);
    }
    if (layer instanceof Marker) {
      const icon = layer.getElement()?.querySelector<HTMLElement>(".collection-marker-point");
      if (!icon) return;
      const location = position(layer.getLatLng());
      const dot = doc.createElementNS(namespace, "circle");
      dot.setAttribute("cx", String(location.x));
      dot.setAttribute("cy", String(location.y));
      dot.setAttribute("r", layer.getElement()?.classList.contains("collection-marker-selected") ? "9" : "6");
      dot.setAttribute("fill", icon.style.backgroundColor);
      dot.setAttribute("stroke", "white");
      dot.setAttribute("stroke-width", "2");
      const title = doc.createElementNS(namespace, "title");
      title.textContent = layer.options.title ?? "";
      dot.append(title);
      overlay.append(dot);
    }
  });
  viewport.append(overlay);
  const distances = doc.createElement("aside");
  for (const value of map.getContainer().querySelectorAll<HTMLElement>(".leaflet-control-scale-line")) {
    const line = doc.createElement("div");
    line.textContent = value.textContent;
    line.style.width = String((value.offsetWidth * width) / span) + "px";
    distances.append(line);
  }
  viewport.append(distances);
  if (!images.length) throw new Error("Der Druckausschnitt enthält keine Kartenkacheln");
  await Promise.all(images.map((image) => image.decode()));
}
