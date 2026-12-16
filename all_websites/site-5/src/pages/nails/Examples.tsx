import { useRef, useState } from "react";
import a from "../../../assets/original-b8dbc798d93edb019e4b.jpg?url";
import b from "../../../assets/original-dd44b41a71fa950584b2.jpg?url";
import c from "../../../assets/original-f6522bbb8b6e60c50999.jpg?url";
import d from "../../../assets/original-9ab85b7277b6e6fc2913.jpg?url";
import e from "../../../assets/original-c298e2b4363643e47059.jpg?url";

const examples = [
  { src: a, alt: "Naturfarbene Spitzen mit feinen weißen Verzierungen" },
  { src: b, alt: "Goldfarbene Nailart mit weißen Ornamenten" },
  { src: c, alt: "Pinke Nagelgestaltung mit Ornamenten und Steinchen" },
  { src: d, alt: "Helle French-Spitzen mit filigranem Muster" },
  { src: e, alt: "Dunkle Spitzen mit Glitzer und geschwungenen Linien" },
];

export default function Examples() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const opener = useRef<HTMLAnchorElement | null>(null);
  return (
    <div className="nails-examples">
      <h3>Einblicke in meine Arbeiten</h3>
      <p>Bild auswählen und vollständig vergrößern.</p>
      <div className="nails-example-grid">
        {examples.map((item, index) => (
          <a
            key={item.src}
            href={item.src}
            aria-label={item.alt + " – vergrößern"}
            onClick={(event) => {
              event.preventDefault();
              opener.current = event.currentTarget;
              setSelected(index);
              dialog.current?.showModal();
            }}
          >
            <img src={item.src} alt={item.alt} loading="lazy" width={index === 2 ? 800 : 920} height={index === 2 ? 450 : 690} />
          </a>
        ))}
      </div>
      <dialog ref={dialog} className="nails-dialog" onClose={() => opener.current?.focus()} aria-label="Nagelarbeit vergrößert">
        <button type="button" onClick={() => dialog.current?.close()}>
          Schließen
        </button>
        <img src={examples[selected].src} alt={examples[selected].alt} />
        <p>{examples[selected].alt}</p>
        <a href={examples[selected].src} target="_blank" rel="noreferrer">
          Originalbild öffnen
        </a>
      </dialog>
    </div>
  );
}
