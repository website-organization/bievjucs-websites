import { Link } from "react-router-dom";
import { AppointmentForm } from "../../components/AppointmentForm";
import { Introduction, Treatment } from "./Treatment";
import Prices from "./Prices";
import Care from "./Care";
import Gallery from "./Gallery";
import { photos } from "./media";
import styles from "./styles";

export default function Lashes() {
  const hero = photos[1];
  return (
    <main id="hauptinhalt" className="lashes-page" tabIndex={-1}>
      <style>{styles}</style>
      <div className="lashes-hero lashes-split">
        <div>
          <p className="lashes-eyebrow">Manu’s Nail Art · Neufahrn</p>
          <h1>
            Lashes.
            <br />
            Ihr Augenaufschlag.
          </h1>
          <p className="lashes-lead">
            Wimpernverlängerung und Wimpernverdichtung mit Silk Lashes – von der gewünschten Wirkung bis zur richtigen Pflege.
          </p>
          <p>Hier finden Sie Behandlung, vollständige Preise und Arbeitsbeispiele für Ihre persönliche Entscheidung.</p>
          <a className="button" href="#anfrage">
            Termin anfragen
          </a>
        </div>
        <figure>
          <img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} fetchPriority="high" />
          <figcaption>Ein Arbeitsbeispiel aus der Wimperngalerie.</figcaption>
        </figure>
      </div>
      <nav className="lashes-local-nav" aria-label="Abschnitte auf Lashes">
        <a href="#behandlung">Behandlung</a>
        <a href="#preise">Preise</a>
        <a href="#pflege">Pflege</a>
        <a href="#galerie">Galerie</a>
      </nav>
      <Introduction />
      <Treatment />
      <Prices />
      <Care />
      <Gallery />
      <section id="anfrage" className="lashes-section lashes-request">
        <div className="lashes-reading">
          <p className="lashes-eyebrow">Ihr persönlicher Termin</p>
          <h2>Termin vereinbaren</h2>
          <AppointmentForm />
          <p>
            Sie interessieren sich für die Ausbildung? <Link to="/schulungen.html">Lashes-Schulungen ansehen</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
