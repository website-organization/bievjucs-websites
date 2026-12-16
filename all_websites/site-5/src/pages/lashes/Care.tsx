import text7 from "../../../source-texts/page-13/text-7";
import text8 from "../../../source-texts/page-13/text-8";
import text9 from "../../../source-texts/page-13/text-9";
import text10 from "../../../source-texts/page-13/text-10";
import text11 from "../../../source-texts/page-13/text-11";
import water from "../../../source-texts/page-5/text-8";
import refill from "../../../source-texts/page-5/text-11";

export default function Care() {
  return (
    <section id="pflege" className="lashes-section">
      <div className="lashes-reading">
        <p className="lashes-eyebrow">Vorbereitung & Nachpflege</p>
        <h2>Damit Ihre Wimpern schön bleiben</h2>
        <h3>{text7}</h3>
        <p>{text8}</p>
        <h3>Die ersten 24 Stunden</h3>
        <p className="lashes-notice">{water}</p>
        <h3>{text9}</h3>
        <p>{text10}</p>
        <p>{text11}</p>
        <h3>Pflegeempfehlung: regelmäßiges Auffüllen</h3>
        <p>{refill}</p>
        <p>
          Dies ist die allgemeine Pflegeempfehlung. Für die Abrechnung gelten die gesonderten Wochenstaffeln und die Neupreisregel im Preisabschnitt.
        </p>
      </div>
    </section>
  );
}
