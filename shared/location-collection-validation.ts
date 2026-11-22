import { collectionContent } from "./location-collection-content";
import type { LocationCollection } from "./location-collection-types";

export function validateCollection(data: LocationCollection): void {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(data.id) || !data.title.trim() || data.title.length > 500) {
    throw new Error("Karte benötigt eine begrenzte eindeutige Kennung und Überschrift");
  }
  if (!Array.isArray(data.locations) || !data.locations.length || data.locations.length > 2048) throw new Error("Ungültige Standortmenge");
  if (!Array.isArray(data.backgrounds) || !data.backgrounds.length || data.backgrounds.length > 40) throw new Error("Kartenhintergründe fehlen");
  if (!Number.isInteger(data.zoom) || data.zoom < 0 || data.zoom > 20) throw new Error("Ungültige ursprüngliche Kartenansicht");
  const coordinate = (latitude: number, longitude: number): boolean =>
    Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 85 && Math.abs(longitude) <= 180;
  if (!coordinate(data.latitude, data.longitude)) throw new Error("Ungültiger ursprünglicher Kartenmittelpunkt");
  const identifiers = new Set<string>();
  const layers = new Set<string>();
  for (const layer of data.layers ?? []) {
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(layer.id) || layers.has(layer.id) || !layer.name.trim() || typeof layer.visible !== "boolean") {
      throw new Error("Kartenebene benötigt eine eindeutige Kennung, einen Namen und den ursprünglichen Sichtbarkeitszustand");
    }
    layers.add(layer.id);
  }
  for (const entry of data.locations) {
    if (data.layers && (!entry.layer || !layers.has(entry.layer))) throw new Error("Standort ohne zugehörige Originalebene");
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(entry.id) || identifiers.has(entry.id) || !entry.name.trim() || entry.name.length > 2000) {
      throw new Error("Standort benötigt einen vollständigen eindeutigen Namen und eine eigene Kennung");
    }
    if (!coordinate(entry.latitude, entry.longitude) || !CSS.supports("background-color", entry.color)) {
      throw new Error("Ungültige ursprüngliche Standortkoordinaten oder Markerfarbe");
    }
    identifiers.add(entry.id);
    collectionContent(entry.content, false);
  }
}
