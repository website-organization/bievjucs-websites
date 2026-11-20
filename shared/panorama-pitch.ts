import type { PanoramaScene } from "./panorama-types";

export function panoramaPitchBounds(scene: PanoramaScene, hfov: number, width: number, height: number): { minPitch: number; maxPitch: number } {
  const halfVerticalFov = (180 / Math.PI) * Math.atan((Math.tan((hfov * Math.PI) / 360) * height) / width);
  return {
    minPitch: scene.camera.min.tilt - (scene.camera.min.tilt === -90 ? halfVerticalFov : 0),
    maxPitch: scene.camera.max.tilt + (scene.camera.max.tilt === 90 ? halfVerticalFov : 0),
  };
}
