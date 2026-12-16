import { Link } from "react-router-dom";
import text6 from "../../../source-texts/page-10/text-6";
import text7 from "../../../source-texts/page-10/text-7";
import text8 from "../../../source-texts/page-10/text-8";
import text9 from "../../../source-texts/page-10/text-9";
import text10 from "../../../source-texts/page-10/text-10";
import text11 from "../../../source-texts/page-10/text-11";
import text12 from "../../../source-texts/page-10/text-12";
import text13 from "../../../source-texts/page-10/text-13";
import text14 from "../../../source-texts/page-10/text-14";
import text15 from "../../../source-texts/page-10/text-15";
import text16 from "../../../source-texts/page-10/text-16";
import text17 from "../../../source-texts/page-10/text-17";
import text18 from "../../../source-texts/page-10/text-18";
import LegalSections from "./LegalSections";
import { legalStyles } from "./styles";

export default function Impressum() {
  return (
    <main id="hauptinhalt" className="legal-page" tabIndex={-1}>
      <style>{legalStyles}</style>
      <header className="legal-heading">
        <p className="legal-eyebrow">Manu’s Nail Art · Neufahrn</p>
        <h1>{text6}</h1>
        <nav className="legal-overview" aria-label="Abschnitte im Impressum">
          <a href="#anbieter">Anbieterkennzeichnung</a>
          <a href="#copyright">Copyright</a>
          <a href="#preisirrtum">Preisirrtum</a>
          <a href="#haftung">Haftungsausschluss</a>
          <a href="#bildquellen">Bildquellen</a>
        </nav>
      </header>
      <section id="anbieter" className="provider-details" aria-labelledby="provider-title">
        <h2 id="provider-title">{text7}</h2>
        <address>
          <strong>{text8}</strong>
          <span>{text9}</span>
          <span>{text10}</span>
        </address>
        <dl>
          <div>
            <dt>{text17}</dt>
            <dd>{text18}</dd>
          </div>
          <div>
            <dt>{text11}</dt>
            <dd>
              <a href="tel:+49816561554">{text12}</a>
            </dd>
          </div>
          <div>
            <dt>{text13}</dt>
            <dd>
              <a href="mailto:mfellberg1963@aol.com">{text14}</a>
            </dd>
          </div>
          <div>
            <dt>{text15}</dt>
            <dd>{text16}</dd>
          </div>
        </dl>
      </section>
      <LegalSections />
      <p className="legal-privacy">
        Informationen zum Umgang mit personenbezogenen Daten finden Sie in der <Link to="/datenschutz.html">Datenschutzerklärung</Link>.
      </p>
    </main>
  );
}
