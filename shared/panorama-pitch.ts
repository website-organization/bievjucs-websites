import type { PanoramaScene } from "./panorama-types";

export function panoramaPitchBounds(scene: PanoramaScene, hfov: number, width: number, height: number): { minPitch: number; maxPitch: number } {
  const halfVerticalFov = (180 / Math.PI) * Math.atan((Math.tan((hfov * Math.PI) / 360) * height) / width);
  return { minPitch: scene.camera.min.tilt - halfVerticalFov, maxPitch: scene.camera.max.tilt + halfVerticalFov };
}
