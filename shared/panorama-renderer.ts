import { PanoramaCss3 } from "./panorama-css3";
import type { PanoramaRenderer, PanoramaRenderLibrary, PanoramaRenderParameters } from "./panorama-renderer-types";

const installed = new WeakSet<PanoramaRenderLibrary>();

export function preparePanoramaRenderer(): void {
  const library = window.libpannellum;
  if (installed.has(library)) return;
  const NativeRenderer = library.renderer;
  library.renderer = class implements PanoramaRenderer {
    private native: PanoramaRenderer;
    private css?: PanoramaCss3;

    constructor(private container: HTMLElement) {
      this.native = new NativeRenderer(container);
    }

    init(
      image: unknown,
      type: string,
      dynamic: boolean,
      haov: number,
      vaov: number,
      offset: number,
      ready: () => void,
      parameters?: PanoramaRenderParameters,
    ): void {
      this.css?.destroy();
      this.css = undefined;
      const canvas = this.native.getCanvas();
      if (type === "cubemap" && !canvas.getContext("experimental-webgl", { alpha: false, depth: false })) {
        if (dynamic) throw new Error("CSS-Rundgang benötigt unveränderliche Originalflächen");
        this.css = new PanoramaCss3(this.container, canvas, image, parameters);
        queueMicrotask(ready);
      } else {
        this.container.dataset.panoramaRenderer = "webgl";
        this.native.init(image, type, dynamic, haov, vaov, offset, ready, parameters);
      }
    }

    render(pitch: number, yaw: number, hfov: number, parameters?: PanoramaRenderParameters): string | undefined {
      return this.css ? this.css.render(pitch, yaw, hfov, parameters) : this.native.render(pitch, yaw, hfov, parameters);
    }

    resize(): void {
      this.native.resize();
    }

    getCanvas(): HTMLCanvasElement {
      return this.native.getCanvas();
    }

    isLoading(): boolean {
      return this.css ? false : this.native.isLoading();
    }

    setPose(pitch: number, roll: number): void {
      if (this.css) this.css.setPose(pitch, roll);
      else this.native.setPose(pitch, roll);
    }

    destroy(): void {
      this.css?.destroy();
      this.css = undefined;
      this.native.destroy();
      delete this.container.dataset.panoramaRenderer;
    }
  };
  installed.add(library);
}
