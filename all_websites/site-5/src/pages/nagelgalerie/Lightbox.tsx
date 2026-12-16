import { useEffect, useRef, useState } from "react";
import { galleryImages } from "./images";
import "./lightbox.css";

export default function Lightbox({ initialIndex, onClose }: { initialIndex: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState("");
  const [failed, setFailed] = useState("");
  const item = galleryImages[index];
  const move = (step: number) => setIndex((value) => (value + step + galleryImages.length) % galleryImages.length);
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  useEffect(() => {
    if (!playing || loaded !== item.src || failed === item.src) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % galleryImages.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [playing, loaded, failed, item.src]);
  return (
    <dialog
      ref={dialog}
      className="nail-lightbox"
      aria-labelledby="lightbox-title"
      aria-describedby="lightbox-help"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          setPlaying(false);
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="lightbox-top">
        <h2 id="lightbox-title">Nagelgalerie · Arbeit {index + 1}</h2>
        <button type="button" onClick={onClose}>
          Schließen ×
        </button>
      </div>
      <div
        className="lightbox-image"
        onTouchStart={(event) => {
          if (event.touches.length !== 1) {
            touch.current = null;
            return;
          }
          touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchEnd={(event) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            setPlaying(false);
            move(dx < 0 ? 1 : -1);
          }
        }}
      >
        <img
          key={item.src}
          src={item.src}
          alt={item.alt}
          onLoad={() => setLoaded(item.src)}
          onError={() => {
            setFailed(item.src);
            setPlaying(false);
          }}
        />
        {failed === item.src && <p role="status">Das Bild konnte nicht angezeigt werden. Bitte blättern Sie weiter.</p>}
      </div>
      <div className="lightbox-controls">
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            move(-1);
          }}
        >
          ← Vorheriges Bild
        </button>
        <p aria-live={playing ? "off" : "polite"}>
          {index + 1} von {galleryImages.length}
        </p>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            move(1);
          }}
        >
          Nächstes Bild →
        </button>
        <button type="button" aria-pressed={playing} onClick={() => setPlaying((value) => !value)}>
          {playing ? "Diashow pausieren" : "Diashow starten"}
        </button>
      </div>
      <p id="lightbox-help" className="lightbox-help">
        Mit den Pfeiltasten oder durch Wischen blättern. Escape schließt die Bildansicht.
      </p>
      <span className="lightbox-status" role="status">
        {loaded !== item.src && failed !== item.src ? "Bild wird geöffnet." : ""}
      </span>
    </dialog>
  );
}
