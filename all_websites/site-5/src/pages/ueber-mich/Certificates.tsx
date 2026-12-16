import { useEffect, useRef, useState } from "react";
import { certificates } from "./certificate-assets";

export default function Certificates() {
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const startX = useRef(0);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const change = (step: number) => {
    setLoaded(false);
    setFailed(false);
    setActive((value) => (value === null ? null : (value + step + certificates.length) % certificates.length));
  };
  const close = () => {
    setActive(null);
    setPlaying(false);
    dialog.current?.close();
    trigger.current?.focus();
  };
  useEffect(() => {
    if (active !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [active]);
  useEffect(() => {
    if (!playing || !loaded || active === null) return;
    const timer = window.setTimeout(() => {
      setLoaded(false);
      setFailed(false);
      setActive((value) => (value === null ? null : (value + 1) % certificates.length));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [playing, loaded, active]);
  useEffect(() => {
    if (active === null) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [active]);
  const current = active === null ? null : certificates[active];
  return (
    <section aria-labelledby="certificates-title">
      <p className="about-eyebrow">Qualifikationsbelege</p>
      <h2 id="certificates-title">Zertifikate</h2>
      <p>Alle acht Originalbelege können Sie hier vollständig vergrößern.</p>
      <div className="about-certificates">
        {certificates.map((certificate, index) => (
          <button
            type="button"
            key={certificate.full}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setLoaded(false);
              setFailed(false);
              setActive(index);
            }}
            aria-label={certificate.label + " vergrößern"}
          >
            <img src={certificate.preview} alt={certificate.label + " von Manuela Fellberg"} loading="lazy" />
            <span>{certificate.label} vergrößern</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="certificate-dialog"
        aria-label="Zertifikatvergrößerung"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            change(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            change(-1);
          }
        }}
      >
        <div className="certificate-toolbar">
          <button type="button" onClick={() => change(-1)}>
            Zurück
          </button>
          <button type="button" onClick={() => change(1)}>
            Weiter
          </button>
          <button type="button" onClick={() => setPlaying(!playing)}>
            {playing ? "Diashow anhalten" : "Diashow starten"}
          </button>
          <button type="button" onClick={close}>
            Schließen
          </button>
        </div>
        {current && (
          <div
            className="certificate-image"
            onTouchStart={(event) => {
              startX.current = event.changedTouches[0].clientX;
            }}
            onTouchEnd={(event) => {
              const distance = event.changedTouches[0].clientX - startX.current;
              if (Math.abs(distance) > 60) change(distance < 0 ? 1 : -1);
            }}
          >
            {!loaded && !failed && <p role="status">Zertifikat wird geladen.</p>}
            {failed && (
              <p role="alert">
                Das Bild konnte nicht geladen werden.
                <a href={current.full} target="_blank" rel="noreferrer">
                  Originalbild öffnen
                </a>
              </p>
            )}
            <img
              key={current.full}
              src={current.full}
              alt={current.label + " von Manuela Fellberg"}
              onLoad={() => setLoaded(true)}
              onError={() => {
                setFailed(true);
                setPlaying(false);
              }}
            />
          </div>
        )}
        <p aria-live="polite">{active === null ? "" : `Zertifikat ${active + 1} von ${certificates.length}`}</p>
      </dialog>
    </section>
  );
}
