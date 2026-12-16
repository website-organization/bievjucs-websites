import { useEffect, useRef, useState } from "react";
import { photos } from "./media";

type Props = { initial: number; onClose: () => void };

export default function Lightbox({ initial, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const photo = photos[index];
  function move(direction: number) {
    setReady(false);
    setError(false);
    setIndex((current) => (current + direction + photos.length) % photos.length);
  }
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    if (!playing || !ready || error) return;
    const timer = window.setTimeout(() => {
      setReady(false);
      setIndex((current) => (current + 1) % photos.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [playing, ready, error, index]);
  return (
    <dialog
      ref={dialog}
      className="lashes-lightbox"
      aria-label="Wimperngalerie"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="lashes-lightbox-tools">
        <p aria-live="polite">
          Bild {index + 1} von {photos.length}
        </p>
        <button type="button" onClick={() => dialog.current?.close()}>
          Schließen
        </button>
      </div>
      <figure
        onTouchStart={(event) => {
          touch.current = event.changedTouches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touch.current === null) return;
          const distance = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1);
          touch.current = null;
        }}
      >
        <img
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          onLoad={() => setReady(true)}
          onError={() => {
            setError(true);
            setPlaying(false);
          }}
        />
        <figcaption>{photo.alt}</figcaption>
      </figure>
      <p className="lashes-image-status" role="status">
        {error ? "Das Bild konnte nicht geöffnet werden. Bitte ein anderes Bild wählen." : !ready ? "Bild wird geöffnet." : ""}
      </p>
      <div className="lashes-lightbox-tools">
        <button type="button" onClick={() => move(-1)}>
          Zurück
        </button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-pressed={playing}>
          {playing ? "Diashow pausieren" : "Diashow starten"}
        </button>
        <button type="button" onClick={() => move(1)}>
          Weiter
        </button>
      </div>
    </dialog>
  );
}
