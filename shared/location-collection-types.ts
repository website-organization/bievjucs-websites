import type { Map as LeafletMap } from "leaflet";

export type LocationContent =
  | { kind: "text"; text: string }
  | { kind: "image"; url: string; description: string; width: number; height: number }
  | { kind: "element"; tag: string; children: LocationContent[]; href?: string; title?: string };

export interface CollectionLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  color: string;
  content: LocationContent[];
  original: unknown;
}

export interface CollectionBackground {
  id: string;
  name: string;
  template: string;
  maximumZoom: number;
  minimumZoom: number;
  attribution: LocationContent[];
}

export interface LocationCollection {
  id: string;
  title: string;
  language: string;
  latitude: number;
  longitude: number;
  zoom: number;
  scale?: boolean;
  mapCredit?: string;
  viewBounds?: [[number, number], [number, number]];
  information?: LocationContent[];
  locations: CollectionLocation[];
  backgrounds: CollectionBackground[];
}

export type CollectionMessage =
  | "zoomIn"
  | "zoomOut"
  | "load"
  | "privacy"
  | "locations"
  | "filter"
  | "showAll"
  | "close"
  | "directions"
  | "fullscreen"
  | "locate"
  | "locating"
  | "locationDenied"
  | "mapError"
  | "measure"
  | "clearMeasurement"
  | "background"
  | "share"
  | "download"
  | "print"
  | "copied"
  | "copyFailed"
  | "info"
  | "search"
  | "searchButton"
  | "nothingFound"
  | "searchError";

export type CollectionMessages = Record<CollectionMessage, string>;

export interface CollectionRuntime {
  map: LeafletMap;
  select: (location: CollectionLocation) => void;
  destroy: () => void;
}
