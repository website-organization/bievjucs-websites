import { useEffect, useRef, useState } from "react";
import { mapUrl, moveMap, studio } from "./map-url";

export function MapSurface({ satellite }: { satellite: boolean }) {
  const [position, setPosition] = useState(studio);
  const surface = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const element = surface.current;
    let lastWheel = 0;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (Date.now() - lastWheel < 220 || event.deltaY === 0) return;
      lastWheel = Date.now();
      setPosition((previous) => ({
        ...previous,
        zoom: Math.min(20, Math.max(3, previous.zoom + (event.deltaY < 0 ? 1 : -1))),
      }));
    };
    element?.addEventListener("wheel", wheel, { passive: false });
    return () => element?.removeEventListener("wheel", wheel);
  }, []);
  return (
    <div className="map-frame">
      <iframe
        title={satellite ? "Google Maps Satellitenansicht" : "Google Maps Karte – Manu’s Nail Art"}
        src={mapUrl(position, satellite)}
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <button
        type="button"
        ref={surface}
        className="map-surface"
        aria-label="Karte verschieben mit Ziehen oder Pfeiltasten; mit dem Mausrad oder Plus und Minus zoomen"
        onPointerDown={(event) => {
          pointer.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (!pointer.current) return;
          const dx = event.clientX - pointer.current.x;
          const dy = event.clientY - pointer.current.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) setPosition((previous) => moveMap(previous, dx, dy));
          pointer.current = null;
        }}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onKeyDown={(event) => {
          const directions: Record<string, [number, number]> = {
            ArrowLeft: [100, 0],
            ArrowRight: [-100, 0],
            ArrowUp: [0, 100],
            ArrowDown: [0, -100],
          };
          const direction = directions[event.key];
          if (direction) {
            event.preventDefault();
            setPosition((previous) => moveMap(previous, ...direction));
          } else if (["+", "=", "-"].includes(event.key)) {
            event.preventDefault();
            setPosition((previous) => ({
              ...previous,
              zoom: Math.min(20, Math.max(3, previous.zoom + (event.key === "-" ? -1 : 1))),
            }));
          }
        }}
      />
    </div>
  );
}
