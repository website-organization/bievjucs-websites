import { useState } from "react";
import { Link } from "react-router-dom";

export default function Facebook() {
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const profile = "https://www.facebook.com/Manusnailart";
  const source =
    "https://www.facebook.com/plugins/like.php?href=" +
    encodeURIComponent(profile) +
    "&layout=button_count&action=recommend&size=large&share=false&width=280&height=80";
  return (
    <section className="about-facebook" aria-labelledby="facebook-title">
      <div>
        <p className="about-eyebrow">Manu’s Nail Art auf Facebook</p>
        <h2 id="facebook-title">Weiterempfehlen</h2>
        <p>
          Die Facebook-Empfehlungsfunktion wird erst nach Ihrer Aktivierung geladen. Dabei wird eine Verbindung zu Facebook hergestellt; IP-Adresse
          und Browserdaten können übertragen und Ihrem Facebook-Konto zugeordnet werden, wenn Sie angemeldet sind. Facebook kann Cookies verwenden.
        </p>
        <p>
          <Link to="/datenschutz.html">Datenschutz</Link>
          {" · "}
          <a href="https://www.facebook.com/privacy/policy/">Datenschutzhinweise von Facebook</a>
        </p>
        <a href={profile}>Manu’s Nail Art auf Facebook besuchen</a>
      </div>
      <div className="facebook-frame">
        {!enabled ? (
          <button type="button" onClick={() => setEnabled(true)}>
            Facebook-Empfehlung laden
          </button>
        ) : (
          <>
            <iframe title="Facebook-Empfehlung für Manu’s Nail Art" src={source} width="280" height="80" onError={() => setFailed(true)} />
            <p role={failed ? "alert" : undefined}>
              {failed
                ? "Die Facebook-Funktion ist derzeit nicht verfügbar."
                : "Falls Facebook keine Funktion anzeigt, können Sie das Profil direkt aufrufen."}
            </p>
            <button type="button" onClick={() => setEnabled(false)}>
              Facebook-Einbettung schließen
            </button>
          </>
        )}
      </div>
    </section>
  );
}
