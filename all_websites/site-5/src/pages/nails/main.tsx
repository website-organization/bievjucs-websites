import { Link } from "react-router-dom";
import { AppointmentForm } from "../../components/AppointmentForm";
import hero from "../../../assets/prepared-8c129a239561fb6008e93eb9.png?url";
import Prices from "./Prices";
import Care from "./Care";
import Examples from "./Examples";
import w6 from "../../../source-texts/page-3/text-6";
import w7 from "../../../source-texts/page-3/text-7";
import w8 from "../../../source-texts/page-3/text-8";
import w9 from "../../../source-texts/page-3/text-9";
import w10 from "../../../source-texts/page-3/text-10";
import w11 from "../../../source-texts/page-3/text-11";
import w12 from "../../../source-texts/page-3/text-12";
import w13 from "../../../source-texts/page-3/text-13";
import w14 from "../../../source-texts/page-3/text-14";
import b6 from "../../../source-texts/page-12/text-6";
import b7 from "../../../source-texts/page-12/text-7";
import b8 from "../../../source-texts/page-12/text-8";
import b9 from "../../../source-texts/page-12/text-9";
import b10 from "../../../source-texts/page-12/text-10";
import b11 from "../../../source-texts/page-12/text-11";
import b12 from "../../../source-texts/page-12/text-12";
import s6 from "../../../source-texts/page-4/text-6";
import s16 from "../../../source-texts/page-4/text-16";
import "./nails.css";
import "./examples.css";
import "./responsive.css";

export default function Nails() {
  return (
    <main id="hauptinhalt" className="nails-page" tabIndex={-1}>
      <div className="nails-intro">
        <p className="nails-eyebrow">Manu’s Nail Art · Neufahrn</p>
        <h1>Nails – Gestaltung, Preise und Pflege</h1>
        <p>Individuelle Nagelgestaltung für Finger und Füße – mit allen Preisen und Hinweisen für Ihren Termin.</p>
      </div>
      <nav className="nails-sections" aria-label="Abschnitte auf dieser Seite">
        <a href="#gestaltung">Gestaltung</a>
        <a href="#hochzeitsnaegel">Hochzeitsnägel</a>
        <a href="#nagelkauer">Nagelkauer</a>
        <a href="#preise">Preise</a>
        <a href="#pflege">Pflege &amp; Vorbereitung</a>
      </nav>
      <section id="gestaltung" className="nails-section">
        <div className="nails-design">
          <div>
            <p className="nails-eyebrow">Individuell gestaltet</p>
            <h2>{s6}</h2>
            <p className="nails-history">Aus der ursprünglichen Studio-Vorstellung:</p>
            <p>{s16}</p>
          </div>
          <figure>
            <img src={hero} width="828" height="725" alt="Pinke Nailart mit silbernen Verzierungen und Glitzer" />
            <figcaption>Pinke Nailart mit silbernen Verzierungen.</figcaption>
          </figure>
        </div>
        <div id="hochzeitsnaegel" className="nails-reading">
          <h3>{w6}</h3>
          <p>{[w7, w8, w9, w10, w11, w12, w13, w14].join(" ")}</p>
        </div>
        <Examples />
        <p>
          <Link to="/nagelgalerie.html">Alle Arbeiten in der Nagelgalerie ansehen</Link>
        </p>
      </section>
      <section id="nagelkauer" className="nails-section nails-tinted">
        <div className="nails-reading">
          <p className="nails-eyebrow">Persönliche Betreuung</p>
          <h2>{b6}</h2>
          <p>{b7}</p>
          <p>{b8}</p>
          <h3>{b9}</h3>
          <p>{b10}</p>
          <p>{b11}</p>
          <p>{b12}</p>
        </div>
      </section>
      <Prices />
      <Care />
      <section id="anfrage" className="nails-section">
        <h2>Termin vereinbaren</h2>
        <AppointmentForm />
      </section>
    </main>
  );
}
