export interface PanoramaCamera {
  pan: number;
  tilt: number;
  fov: number;
}

export interface PanoramaHotspot {
  pan: number;
  tilt: number;
  scene: string | null;
  attributes: Record<string, string>;
  image?: { src: string; width: number; height: number };
}

export interface PanoramaScene {
  url: string;
  label: string;
  faces: [string, string, string, string, string, string];
  camera: { start: PanoramaCamera; min: PanoramaCamera; max: PanoramaCamera };
  fov_mode?: number;
  control: Record<string, string>;
  autorotate: Record<string, string>;
  hotspots: PanoramaHotspot[];
}

export interface PanoramaTour {
  initial: string;
  scenes: PanoramaScene[];
  navigation: { label: string; scene: string | null; url: string | null }[];
  provenance?: { texts: string[]; links: { text: string; url: string }[] };
  information?: {
    label: string;
    texts: string[];
    images: { label: string; src: string; width: number; height: number }[];
    links?: { text: string; url: string }[];
  };
}

export interface PanoramaMessages {
  label: string;
  navigation: string;
  zoomIn: string;
  zoomOut: string;
  fullscreen: string;
  loading: string;
  error: string;
  close: string;
  motion?: string;
  pauseMotion?: string;
  resumeMotion?: string;
  provenance?: string;
  resetView?: string;
}

export interface PanoramaInformation {
  label: string;
  content: HTMLElement;
}

export interface PanoramaViewer {
  getScene(): string;
  getYaw(): number;
  getPitch(): number;
  getHfov(): number;
  getConfig(): Record<string, unknown>;
  setYaw(value: number, animated?: boolean): PanoramaViewer;
  setPitch(value: number, animated?: boolean): PanoramaViewer;
  setHfov(value: number, animated?: boolean): PanoramaViewer;
  setHfovBounds(bounds: [number, number]): PanoramaViewer;
  addScene(scene: string, configuration: Record<string, unknown>): PanoramaViewer;
  loadScene(scene: string): PanoramaViewer;
  toggleFullscreen(): PanoramaViewer;
  resize(): PanoramaViewer;
  stopMovement(): void;
  destroy(): void;
  on(event: string, callback: () => void): PanoramaViewer;
}

export interface PanoramaApi {
  viewer(element: HTMLElement, configuration: Record<string, unknown>): PanoramaViewer;
}

declare global {
  interface Window {
    pannellum: PanoramaApi;
  }
}
