import { useState } from "react";
import { Link } from "react-router-dom";
import { MapSurface } from "./MapSurface";
import { mapsLink, streetViewUrl } from "./map-url";

export function GoogleMap() {
  const [active, setActive] = useState(false);
  const [view, setView] = useState("Karte");
  return (
    <div className="google-map">
      <a className="button maps-open" href={mapsLink} target="_blank" rel="noreferrer">
        In Google Maps öffnen
      </a>
      {active ? (
        <>
          <div className="map-views" role="group" aria-label="Kartenansicht">
            {["Karte", "Satellit", "Street View"].map((label) => (
              <button key={label} type="button" aria-pressed={view === label} onClick={() => setView(label)}>
                {label}
              </button>
            ))}
          </div>
          {view === "Street View" ? (
            <div className="map-frame">
              <iframe
                title="Google Street View am Standort Dietersheimer Strasse 14b"
                src={streetViewUrl}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <MapSurface satellite={view === "Satellit"} />
          )}
          <p className="map-note">Karte ziehen und mit dem Mausrad zoomen. In Street View stehen die Google-Bedienelemente zur Verfügung.</p>
          <button className="map-unload" type="button" onClick={() => setActive(false)}>
            Google-Karte schließen
          </button>
        </>
      ) : (
        <div className="map-consent">
          <div>
            <h3>Google Maps für Ihre Anfahrt</h3>
            <p>Beim Laden wird eine Verbindung zu Google hergestellt. Dabei wird unter anderem Ihre IP-Adresse übertragen.</p>
            <p>
              <Link to="/datenschutz.html">Hinweise zum Datenschutz</Link>
            </p>
            <button type="button" onClick={() => setActive(true)}>
              Google-Karte laden
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
