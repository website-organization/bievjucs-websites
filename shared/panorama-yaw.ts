import type { PanoramaScene } from "./panorama-types";

export function panoramaYawBounds(
  scene: PanoramaScene,
  hfov: number,
  pitch: number,
  width: number,
  height: number,
): { minYaw: number; maxYaw: number } {
  const span = scene.camera.max.pan - scene.camera.min.pan;
  if (span >= 360) return { minYaw: -180, maxYaw: 180 };
  const tangent = (Math.tan((hfov * Math.PI) / 360) * height) / width;
  const remainder = pitch === 0 ? Infinity : 1 / Math.tan((Math.abs(pitch) * Math.PI) / 180) - tangent;
  const extra = remainder > 0 ? ((180 / Math.PI) * Math.atan(tangent / remainder) * span) / 360 : 0;
  return { minYaw: -scene.camera.max.pan + extra, maxYaw: -scene.camera.min.pan - extra };
}
