import text20 from "../../../source-texts/page-5/text-20";
import text21 from "../../../source-texts/page-5/text-21";
import text22 from "../../../source-texts/page-5/text-22";
import text23 from "../../../source-texts/page-5/text-23";
import text24 from "../../../source-texts/page-5/text-24";
import text25 from "../../../source-texts/page-5/text-25";
import text26 from "../../../source-texts/page-5/text-26";
import text27 from "../../../source-texts/page-5/text-27";
import text28 from "../../../source-texts/page-5/text-28";
import text29 from "../../../source-texts/page-5/text-29";
import text30 from "../../../source-texts/page-5/text-30";
import text31 from "../../../source-texts/page-5/text-31";

const prices = [
  [text20, text21],
  [text22, text23],
  [text24, text25],
  [text26, text27],
  [text28, text29],
];

export default function Prices() {
  return (
    <section id="preise" className="lashes-section lashes-price-section">
      <div className="lashes-prices">
        <p className="lashes-eyebrow">Leistungen & Preisbedingungen</p>
        <h2>Preise für Ihre Wimpern</h2>
        <dl>
          {prices.map(([label, price]) => (
            <div className="lashes-price-row" key={label}>
              <dt>{label}</dt>
              <dd>{price}</dd>
            </div>
          ))}
        </dl>
        <p className="lashes-notice">{text30}</p>
        <div className="lashes-price-row">
          <h3>{text31}</h3>
          <p>Preis je nach Arbeitsaufwand</p>
        </div>
        <p>Die Wochenstaffeln sind Preisbedingungen. Die allgemeine Auffüllempfehlung unter Pflege ersetzt diese Fristen nicht.</p>
      </div>
    </section>
  );
}
