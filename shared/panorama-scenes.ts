import type { PanoramaScene } from "./panorama-types";
import { panoramaHotspot } from "./panorama-hotspots";
import { panoramaPitchBounds } from "./panorama-pitch";
import { panoramaYawBounds } from "./panorama-yaw";

export function panoramaYaw(pan: number): number {
  return ((((180 - pan) % 360) + 360) % 360) - 180;
}

function fovScale(mode: number, width: number, height: number): number {
  if (mode === 1) return 1;
  if (mode === 2) return width / Math.hypot(width, height);
  if (mode === 3) return Math.min(width / height, 4 / 3);
  return width / height;
}

export function horizontalFov(fov: number, mode: number, width: number, height: number): number {
  return (360 / Math.PI) * Math.atan(fovScale(mode, width, height) * Math.tan((fov * Math.PI) / 360));
}

export function originalFov(hfov: number, mode: number, width: number, height: number): number {
  return (360 / Math.PI) * Math.atan(Math.tan((hfov * Math.PI) / 360) / fovScale(mode, width, height));
}

export function panoramaFovBounds(scene: PanoramaScene, width: number, height: number): { min: number; max: number } {
  const mode = scene.fov_mode ?? 0;
  const horizontal = scene.camera.max.pan - scene.camera.min.pan;
  const vertical = scene.camera.max.tilt - scene.camera.min.tilt;
  const max = Math.min(
    horizontalFov(scene.camera.max.fov, mode, width, height),
    horizontal < 180 ? horizontal : Infinity,
    vertical < 180 ? horizontalFov(vertical, 0, width, height) : Infinity,
  );
  return { min: Math.min(max, horizontalFov(scene.camera.min.fov, mode, width, height)), max };
}

export function panoramaScene(scene: PanoramaScene, width: number, height: number): Record<string, unknown> {
  const { start } = scene.camera;
  const bounds = panoramaFovBounds(scene, width, height);
  return {
    type: "cubemap",
    title: scene.label,
    cubeMap: scene.faces,
    yaw: panoramaYaw(start.pan),
    pitch: start.tilt,
    hfov: Math.max(bounds.min, Math.min(bounds.max, horizontalFov(start.fov, scene.fov_mode ?? 0, width, height))),
    ...panoramaYawBounds(scene, horizontalFov(start.fov, scene.fov_mode ?? 0, width, height), start.tilt, width, height),
    ...panoramaPitchBounds(scene, horizontalFov(start.fov, scene.fov_mode ?? 0, width, height), width, height),
    minHfov: bounds.min,
    maxHfov: bounds.max,
    draggable: scene.control.lockedmouse !== "1",
    disableKeyboardCtrl: scene.control.lockedkeyboard === "1",
    mouseZoom: false,
    keyboardZoom: false,
    capturedKeyNumbers: [37, 38, 39, 40],
    autoRotate: false,
    friction: scene.control.simulatemass === "0" ? 1 : 0.1,
    doubleClickZoom: false,
    hotSpots: scene.hotspots
      .filter((hotspot) => hotspot.scene !== null)
      .map((hotspot, index) => ({
        type: "scene",
        sceneId: hotspot.scene,
        text: hotspot.attributes.title ?? "",
        yaw: panoramaYaw(hotspot.pan),
        pitch: hotspot.tilt,
        createTooltipFunc: (element: HTMLElement) => panoramaHotspot(element, index, hotspot.attributes.title ?? "", hotspot.image),
      })),
  };
}
