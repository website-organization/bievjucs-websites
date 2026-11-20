import type { PanoramaScene, PanoramaViewer } from "./panorama-types";

export interface PanoramaTouchPoint {
  x: number;
  y: number;
}

export function panoramaTouchGeometry(points: Iterable<PanoramaTouchPoint>): PanoramaTouchPoint & { distance: number } {
  const [first, second = first] = points;
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2, distance: Math.hypot(first.x - second.x, first.y - second.y) };
}

export function movePanoramaTouch(
  view: HTMLElement,
  viewer: PanoramaViewer,
  scene: PanoramaScene,
  before: ReturnType<typeof panoramaTouchGeometry>,
  after: ReturnType<typeof panoramaTouchGeometry>,
): { yaw: number; pitch: number } {
  const hfov = viewer.getHfov();
  const vfov = (360 / Math.PI) * Math.atan((Math.tan((hfov * Math.PI) / 360) * view.clientHeight) / view.clientWidth);
  const direction = scene.control.invertcontrol === "0" ? -1 : 1;
  const yaw = (direction * (before.x - after.x) * hfov) / view.clientWidth;
  const pitch = (direction * (after.y - before.y) * vfov) / view.clientHeight;
  viewer.stopMovement();
  viewer.setYaw(viewer.getYaw() + yaw, false);
  viewer.setPitch(viewer.getPitch() + pitch, false);
  if (before.distance > 0 && after.distance > 0)
    viewer.setHfov((360 / Math.PI) * Math.atan((Math.tan((hfov * Math.PI) / 360) * before.distance) / after.distance), false);
  return { yaw, pitch };
}
