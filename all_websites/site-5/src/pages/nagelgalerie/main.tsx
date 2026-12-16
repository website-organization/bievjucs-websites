import { useState } from "react";
import intro from "../../../source-texts/page-1/text-5";
import { galleryImages } from "./images";
import Lightbox from "./Lightbox";
import "./gallery.css";

export default function Nagelgalerie() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <main id="hauptinhalt" className="nail-gallery" tabIndex={-1}>
      <header className="gallery-intro">
        <p className="gallery-eyebrow">Manu’s Nail Art · Neufahrn</p>
        <h1>Nagelgalerie</h1>
        <p className="gallery-subtitle">Originalarbeiten für Finger- und Fußnägel</p>
        <p>{intro}</p>
      </header>
      <section aria-labelledby="gallery-heading">
        <div className="gallery-heading">
          <h2 id="gallery-heading">Inspiration bis in die Spitzen</h2>
          <p>{galleryImages.length} Arbeitsbeispiele</p>
        </div>
        <p className="gallery-help">
          Ein Bild auswählen und in Ruhe vergrößern. In der Bildansicht können Sie blättern, wischen oder die Diashow starten.
        </p>
        <ul className="gallery-grid">
          {galleryImages.map((item, index) => (
            <li key={item.src}>
              <button
                type="button"
                className="gallery-tile"
                aria-label={`Arbeitsbeispiel ${index + 1} vergrößern`}
                aria-haspopup="dialog"
                onClick={() => setSelected(index)}
              >
                <span className="gallery-picture">
                  <img
                    src={item.src}
                    width={item.width}
                    height={item.height}
                    alt={item.alt}
                    loading={index < 3 ? "eager" : "lazy"}
                    decoding="async"
                    style={{ maxWidth: item.width }}
                  />
                </span>
                <span className="gallery-caption">
                  <span>Arbeit {String(index + 1).padStart(3, "0")}</span>
                  <span>
                    Vergrößern <span aria-hidden="true">↗</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {selected !== null && <Lightbox initialIndex={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
