import { lazy, Suspense, useRef, useState } from "react";
import { photos } from "./media";

const Lightbox = lazy(() => import("./Lightbox"));

export default function Gallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  function close() {
    setSelected(null);
    opener.current?.focus();
  }
  return (
    <section id="galerie" className="lashes-section">
      <p className="lashes-eyebrow">Einblicke in die Arbeit</p>
      <h2>Galerie</h2>
      <p>Vier Arbeitsbeispiele – wählen Sie ein Bild für die vollständige Ansicht.</p>
      <div className="lashes-gallery">
        {photos.map((photo, index) => (
          <button
            type="button"
            key={photo.src}
            aria-label={photo.alt + " vergrößern"}
            onClick={(event) => {
              opener.current = event.currentTarget;
              setSelected(index);
            }}
          >
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
            <span>Bild {index + 1} vergrößern ↗</span>
          </button>
        ))}
      </div>
      {selected !== null && (
        <Suspense fallback={null}>
          <Lightbox initial={selected} onClose={close} />
        </Suspense>
      )}
    </section>
  );
}
