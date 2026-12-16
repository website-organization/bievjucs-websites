import nailart from "../../../assets/prepared-8c129a239561fb6008e93eb9.png?url";
import nailsTitle from "../../../source-texts/page-4/text-6";
import lashesTitle from "../../../source-texts/page-4/text-7";
import eveningTitle from "../../../source-texts/page-9/text-15";
import eveningText from "../../../source-texts/page-9/text-16";
import shortTitle from "../../../source-texts/page-9/text-17";
import shortText from "../../../source-texts/page-9/text-18";
import atmosphereTitle from "../../../source-texts/page-9/text-23";
import atmosphereText from "../../../source-texts/page-9/text-24";
import productTitle from "../../../source-texts/page-9/text-27";
import productText from "../../../source-texts/page-9/text-28";
import "./start.css";

const benefits = [
  [eveningTitle, eveningText],
  [shortTitle, shortText],
  [atmosphereTitle, atmosphereText],
  [productTitle, productText],
];

export default function StartPage() {
  return (
    <main id="hauptinhalt" className="start-page" tabIndex={-1}>
      <section className="start-hero" aria-labelledby="start-title">
        <div className="start-introduction">
          <p className="start-location">Manu’s Nail Art · Neufahrn</p>
          <h1 id="start-title">
            Nails &amp; Lashes.
            <br />
            So individuell wie Sie.
          </h1>
          <span className="start-accent" aria-hidden="true" />
          <p className="start-lead">
            Ich gestalte Ihre Traumnägel! Individuelle Nailart und Wimpernverlängerung in gemütlicher Atmosphäre – bei Manuela Fellberg in Neufahrn.
          </p>
          <p className="start-experience">Persönliche Betreuung. Ausbildung im Nageldesign seit 1993.</p>
        </div>
        <figure className="start-work">
          <img src={nailart} alt="Pinke Nailart mit silbernem Glitzer und geschwungenen Verzierungen" width={828} height={725} fetchPriority="high" />
          <figcaption>Individuelle Nailart · eine Arbeit von Manu’s Nail Art</figcaption>
        </figure>
      </section>
      <section className="start-services" aria-label="Meine Leistungen">
        <div>
          <p className="start-number" aria-hidden="true">
            01
          </p>
          <h2>{nailsTitle}</h2>
          <p>Modellierte Finger- und Fußnägel, Nailartmalerei, Glitzer, Strass und Nagelpiercing für Ihre Gestaltung.</p>
        </div>
        <div>
          <p className="start-number" aria-hidden="true">
            02
          </p>
          <h2>{lashesTitle}</h2>
          <p>Wimpernverlängerung und Wimpernverdichtung mit einzelnen synthetischen Wimpern in verschiedenen Längen und Stärken.</p>
        </div>
      </section>
      <section className="start-personal" aria-labelledby="personal-title">
        <div className="start-personal-heading">
          <p className="start-location">Zeit für Ihre Wünsche</p>
          <h2 id="personal-title">
            Persönlich. Entspannt.
            <br />
            Passend zu Ihrem Alltag.
          </h2>
        </div>
        <div className="start-benefits">
          {benefits.map(([title, description]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
