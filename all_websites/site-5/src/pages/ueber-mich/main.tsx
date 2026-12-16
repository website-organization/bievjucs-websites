import portrait from "../../../assets/prepared-350991b308a806cf0f020888.png?url";
import Certificates from "./Certificates";
import Facebook from "./Facebook";
import PageStyles from "./page-styles";
import text7 from "../../../source-texts/page-9/text-7";
import text8 from "../../../source-texts/page-9/text-8";
import text9 from "../../../source-texts/page-9/text-9";
import text10 from "../../../source-texts/page-9/text-10";
import text11 from "../../../source-texts/page-9/text-11";
import text12 from "../../../source-texts/page-9/text-12";
import text13 from "../../../source-texts/page-9/text-13";
import text14 from "../../../source-texts/page-9/text-14";
import text15 from "../../../source-texts/page-9/text-15";
import text16 from "../../../source-texts/page-9/text-16";
import text17 from "../../../source-texts/page-9/text-17";
import text18 from "../../../source-texts/page-9/text-18";
import text20 from "../../../source-texts/page-9/text-20";
import text21 from "../../../source-texts/page-9/text-21";
import text22 from "../../../source-texts/page-9/text-22";
import text23 from "../../../source-texts/page-9/text-23";
import text24 from "../../../source-texts/page-9/text-24";
import text25 from "../../../source-texts/page-9/text-25";
import text26 from "../../../source-texts/page-9/text-26";
import text27 from "../../../source-texts/page-9/text-27";
import text28 from "../../../source-texts/page-9/text-28";
import text29 from "../../../source-texts/page-9/text-29";
import text30 from "../../../source-texts/page-9/text-30";
import text31 from "../../../source-texts/page-9/text-31";
import text32 from "../../../source-texts/page-9/text-32";
import text33 from "../../../source-texts/page-9/text-33";
import text34 from "../../../source-texts/page-9/text-34";
import text35 from "../../../source-texts/page-9/text-35";
import text36 from "../../../source-texts/page-9/text-36";
import text37 from "../../../source-texts/page-9/text-37";
import text38 from "../../../source-texts/page-9/text-38";
import text39 from "../../../source-texts/page-9/text-39";

export default function AboutMe() {
  return (
    <main id="hauptinhalt" className="about-page" tabIndex={-1}>
      <PageStyles />
      <section className="about-intro" aria-labelledby="about-title">
        <div>
          <p className="about-eyebrow">Über mich · Manu’s Nail Art</p>
          <h1 id="about-title">{text31}</h1>
          <p className="about-lead">{text9}</p>
          <p>{text7}</p>
          <p>{text8}</p>
          <p>{text10}</p>
        </div>
        <figure className="about-portrait">
          <img src={portrait} width="1254" height="1254" alt="Manuela Fellberg" fetchPriority="high" />
          <figcaption>Ihre Ansprechpartnerin für Nails und Lashes in Neufahrn</figcaption>
        </figure>
      </section>
      <section className="about-history" aria-labelledby="education-title">
        <div>
          <p className="about-eyebrow">Ausbildung & Weiterbildung</p>
          <h2 id="education-title">Mein Weg zur Nailart</h2>
          <p>Von der Ausbildung im September 1993 bis zu den Qualifikationen als Wimpernstylistin und Trainerin.</p>
        </div>
        <ol className="about-timeline">
          {[text32, text33, text34, text35, text36, text37, text38, text39].map((text) => (
            <li key={text}>
              <strong>{text.slice(0, 4)}</strong>
              <span>{text.slice(5)}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="care-title">
        <p className="about-eyebrow">Persönlich betreut</p>
        <h2 id="care-title">{text14}</h2>
        <div className="about-benefits">
          {[
            [text15, text16],
            [text17, text18],
            ["Kurze Arbeitszeit, abhängig von der Behandlung.", text20],
            [text21, text22],
            [text23, text24],
            [text25, text26],
            [text27, text28],
            [text29, text30],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <div className="about-personal">
          <p>{text11}</p>
          <p className="about-tax-note">
            Hinweis zur Originalaussage: Der frühere Footer nennt abweichend Kleinunternehmerstatus ohne Umsatzsteuerberechnung. Der verbindliche
            Umsatzsteuerstatus muss vor Veröffentlichung geklärt werden.
          </p>
          <p>{text12}</p>
          <blockquote>{text13}</blockquote>
        </div>
      </section>
      <Certificates />
      <Facebook />
    </main>
  );
}
