import "./panorama-css3.css";
import type { PanoramaRenderParameters } from "./panorama-renderer-types";

const orientations = ["", "rotateY(-90deg)", "rotateY(180deg)", "rotateY(90deg)", "rotateX(-90deg)", "rotateX(90deg)"];

export class PanoramaCss3 {
  private world: HTMLDivElement;
  private stage: HTMLDivElement;
  private faces: { image: HTMLImageElement; transform: string }[] = [];
  private pitch = 0;
  private roll = 0;

  constructor(
    private container: HTMLElement,
    private canvas: HTMLCanvasElement,
    images: unknown,
    parameters: PanoramaRenderParameters = {},
  ) {
    if (!CSS.supports("transform-style", "preserve-3d") || !CSS.supports("perspective", "1px"))
      throw new Error("Panorama benötigt WebGL oder räumliche CSS-Transformationen");
    if (
      !Array.isArray(images) ||
      images.length !== 6 ||
      !images.every(
        (image): image is HTMLImageElement =>
          image instanceof HTMLImageElement &&
          image.complete &&
          image.naturalWidth > 0 &&
          image.naturalWidth === image.naturalHeight &&
          new URL(image.currentSrc || image.src, location.href).origin === location.origin,
      )
    )
      throw new Error("CSS-Rundgang benötigt sechs vollständig geladene lokale Originalflächen");
    this.stage = document.createElement("div");
    this.stage.className = "panorama-css3-stage";
    this.world = document.createElement("div");
    this.world.className = "panorama-css3-world";
    this.world.setAttribute("aria-hidden", "true");
    const edge = Math.max(...images.map((image) => image.naturalWidth));
    for (const [index, image] of images.entries()) {
      image.alt = "";
      image.className = "panorama-css3-face";
      image.dataset.panoramaFace = String(index);
      Object.assign(image.style, {
        width: `${String(edge)}px`,
        height: `${String(edge)}px`,
        left: `${String(-edge / 2)}px`,
        top: `${String(-edge / 2)}px`,
        transform: `${orientations[index] ?? ""} translateZ(${String(-edge / 2)}px)`,
      });
      this.faces.push({ image, transform: image.style.transform });
      this.world.append(image);
    }
    this.setPose(parameters.horizonPitch ?? 0, parameters.horizonRoll ?? 0);
    container.dataset.panoramaRenderer = "css3";
    this.stage.append(this.world);
    container.append(this.stage);
  }

  setPose(pitch: number, roll: number): void {
    if (!Number.isFinite(pitch) || !Number.isFinite(roll) || pitch !== 0 || roll !== 0)
      throw new Error("CSS-Rundgang benötigt unveränderte horizontale Original-Würfelflächen");
    this.pitch = pitch;
    this.roll = roll;
  }

  render(pitch: number, yaw: number, hfov: number, parameters: PanoramaRenderParameters = {}): undefined {
    const roll = parameters.roll ?? 0;
    if (![pitch, yaw, hfov, roll].every(Number.isFinite) || hfov <= 0 || hfov >= Math.PI)
      throw new Error("CSS-Rundgang besitzt keine gültige Kamerageometrie");
    const focal = this.canvas.clientWidth / (2 * Math.tan(hfov / 2));
    const camera =
      `perspective(${String(focal)}px) translateZ(${String(focal)}px) rotateZ(${String(roll + this.roll)}rad) ` +
      `rotateX(${String(pitch - this.pitch)}rad) rotateY(${String(yaw)}rad)`;
    for (const face of this.faces) face.image.style.transform = `${camera} ${face.transform}`;
    return undefined;
  }

  destroy(): void {
    this.stage.remove();
    delete this.container.dataset.panoramaRenderer;
  }
}
