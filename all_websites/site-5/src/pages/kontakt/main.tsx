import { Link } from "react-router-dom";
import { AppointmentForm } from "../../components/AppointmentForm";
import contactIntro from "../../../source-texts/page-0/text-11";
import contactTitle from "../../../source-texts/page-0/text-6";
import addressIntro from "../../../source-texts/page-0/text-7";
import street from "../../../source-texts/page-0/text-9";
import town from "../../../source-texts/page-0/text-10";
import telephone from "../../../source-texts/page-0/text-12";
import email from "../../../source-texts/page-0/text-14";
import mobile from "../../../source-texts/page-0/text-16";
import giftText from "../../../source-texts/page-8/text-7";
import giftOrder from "../../../source-texts/page-8/text-8";
import { GoogleMap } from "./GoogleMap";
import "./kontakt.css";
import "./map.css";
import "./gift.css";
import "./responsive.css";

export default function ContactPage() {
  return (
    <main id="hauptinhalt" className="contact-page" tabIndex={-1}>
      <div className="contact-heading">
        <p className="eyebrow">Manu’s Nail Art · Neufahrn</p>
        <h1>
          Kontakt, Anfahrt
          <br />
          und Gutscheine
        </h1>
        <p className="contact-lead">{contactTitle}</p>
      </div>
      <nav className="section-navigation" aria-label="Auf dieser Seite">
        <Link to="#kontaktwege">Kontaktwege</Link>
        <Link to="#anfrage">Anfrage</Link>
        <Link to="#anfahrt">Anfahrt</Link>
        <Link to="#gutscheine">Gutscheine</Link>
      </nav>
      <div className="contact-columns">
        <section id="kontaktwege" className="contact-details" aria-labelledby="contact-title">
          <p className="eyebrow">Persönlich für Sie da</p>
          <h2 id="contact-title">So erreichen Sie mich</h2>
          <p className="contact-person">
            Manu’s Nail Art
            <br />
            Manuela Fellberg
          </p>
          <p>{addressIntro}</p>
          <address>
            {street}
            <br />
            {town}
          </address>
          <p>{contactIntro}</p>
          <dl className="contact-list">
            <div>
              <dt>Telefon</dt>
              <dd>
                <a href="tel:+49816561554">{telephone}</a>
              </dd>
            </div>
            <div>
              <dt>Mobil</dt>
              <dd>
                <a href="tel:+491728478378">{mobile.replace(/^:\s*/, "")}</a>
              </dd>
            </div>
            <div>
              <dt>E-Mail</dt>
              <dd>
                <a href="mailto:mfellberg1963@aol.com">{email.replace(/^:\s*/, "")}</a>
              </dd>
            </div>
          </dl>
          <a className="whatsapp-link" href="https://api.whatsapp.com/send?phone=491728478378" target="_blank" rel="noreferrer">
            Kontakt über WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </section>
        <section id="anfrage" className="request-panel" aria-labelledby="request-title">
          <p className="eyebrow">Ihr nächster Termin</p>
          <h2 id="request-title">Termin anfragen</h2>
          <AppointmentForm />
        </section>
      </div>
      <section id="anfahrt" className="directions" aria-labelledby="directions-title">
        <p className="eyebrow">Ihr Weg zu mir</p>
        <h2 id="directions-title">Anfahrt nach Neufahrn</h2>
        <p>
          {street} · {town}
        </p>
        <GoogleMap />
      </section>
      <section id="gutscheine" className="gift-section" aria-labelledby="gift-title">
        <div className="gift-decoration" aria-hidden="true">
          <span />
          Gutschein
        </div>
        <div>
          <p className="eyebrow">Freude verschenken</p>
          <h2 id="gift-title">Gutscheine für jeden Anlass</h2>
          <p>{giftText}</p>
          <p>{giftOrder}</p>
          <p>
            Abholung bei Manu’s Nail Art, {street}, {town}.
          </p>
          <a className="button" href="tel:+49816561554">
            Gutschein telefonisch bestellen · 08165-61554
          </a>
        </div>
      </section>
    </main>
  );
}
