export interface PanoramaRenderParameters {
  horizonPitch?: number;
  horizonRoll?: number;
  roll?: number;
  returnImage?: boolean;
}

export interface PanoramaRenderer {
  init(
    image: unknown,
    type: string,
    dynamic: boolean,
    haov: number,
    vaov: number,
    offset: number,
    ready: () => void,
    parameters?: PanoramaRenderParameters,
  ): void;
  render(pitch: number, yaw: number, hfov: number, parameters?: PanoramaRenderParameters): string | undefined;
  resize(): void;
  destroy(): void;
  setPose(pitch: number, roll: number): void;
  isLoading(): boolean;
  getCanvas(): HTMLCanvasElement;
}

export interface PanoramaRenderLibrary {
  renderer: new (container: HTMLElement) => PanoramaRenderer;
}

declare global {
  interface Window {
    libpannellum: PanoramaRenderLibrary;
  }
}
