import t15 from "../../../source-texts/page-3/text-15";
import t16 from "../../../source-texts/page-3/text-16";
import t17 from "../../../source-texts/page-3/text-17";
import t19 from "../../../source-texts/page-3/text-19";
import t22 from "../../../source-texts/page-3/text-22";
import t23 from "../../../source-texts/page-3/text-23";
import t24 from "../../../source-texts/page-3/text-24";
import t25 from "../../../source-texts/page-3/text-25";
import t26 from "../../../source-texts/page-3/text-26";
import t37 from "../../../source-texts/page-3/text-37";
import t38 from "../../../source-texts/page-3/text-38";

import t39 from "../../../source-texts/page-3/text-39";

export default function Prices() {
  return (
    <section id="preise" className="nails-section">
      <div className="nails-prices">
        <p className="nails-eyebrow">Leistungen &amp; Bedingungen</p>
        <h2>{t15}</h2>
        <dl className="nails-price-list">
          <div>
            <dt>{t16}</dt>
            <dd>{t17}</dd>
          </div>
          <div>
            <dt>Auffüllen nach vier Wochen</dt>
            <dd>{t19}</dd>
          </div>
          <div>
            <dt>Jede weitere Woche</dt>
            <dd>+5,00 €</dd>
          </div>
        </dl>
        <p>{t22}</p>
        <div className="nails-offer">
          <h3>{t25}</h3>
          <p>{t26}</p>
        </div>
        <h3>{t23}</h3>
        <p>{t24}</p>
        <h3>{t37}</h3>
        <p>
          {t38} {t39}
        </p>
      </div>
    </section>
  );
}
