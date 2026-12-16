import text6 from "../../../source-texts/page-5/text-6";
import text7 from "../../../source-texts/page-5/text-7";
import text9 from "../../../source-texts/page-5/text-9";
import text10 from "../../../source-texts/page-5/text-10";
import text12 from "../../../source-texts/page-5/text-12";
import text13 from "../../../source-texts/page-5/text-13";
import text14 from "../../../source-texts/page-5/text-14";
import text15 from "../../../source-texts/page-5/text-15";
import text16 from "../../../source-texts/page-5/text-16";
import specialHeading from "../../../source-texts/page-5/text-17";
import special from "../../../source-texts/page-5/text-18";
import { effects } from "./media";
import application from "../../../source-texts/page-11/text-7";
import question from "../../../source-texts/page-11/text-8";
import explanation from "../../../source-texts/page-11/text-9";
import effect from "../../../source-texts/page-11/text-10";
import promise from "../../../source-texts/page-11/text-11";
import advice from "../../../source-texts/page-11/text-13";
import attachment from "../../../source-texts/page-11/text-12";

export function Introduction() {
  return (
    <section id="grundlagen" className="lashes-section lashes-split">
      <div>
        <p className="lashes-eyebrow">Silk Lashes</p>
        <h2>{text6}</h2>
        <p>{text7}</p>
        <h3>Ihre gewünschte Wirkung</h3>
        <p>{text13}</p>
        <p>{text12}</p>
        <p>{text14}</p>
      </div>
      <figure>
        <img src={effects} alt="Sechs unterschiedliche Wimpernaufnahmen" width="828" height="787" loading="lazy" />
        <figcaption>Unterschiedliche Wirkungen an vorhandenen Arbeitsbeispielen.</figcaption>
      </figure>
    </section>
  );
}

export function Treatment() {
  return (
    <section id="behandlung" className="lashes-section">
      <div className="lashes-reading">
        <p className="lashes-eyebrow">Die Behandlung</p>
        <h2>Wie werden Wimpern verlängert?</h2>
        <p>{application}</p>
        <p>{attachment}</p>
        <p>{advice}</p>
        <a href="https://www.youtube.com/watch?v=hIk0AEH4yTU">Ablaufvideo auf YouTube ansehen</a>
        <h3>{question}</h3>
        <p>{explanation}</p>
        <p>{effect}</p>
        <p>{promise}</p>
        <h3>{text15}</h3>
        <p>{text16}</p>
        <h3>{specialHeading}</h3>
        <p>{special}</p>
        <h3>Wachstum und Auffüllrhythmus</h3>
        <p>{text9}</p>
        <p>{text10}</p>
        <p>Die Pflegeempfehlung zum Auffüllen finden Sie im Abschnitt Pflege. Die gesonderten Preisfristen stehen bei den Preisen.</p>
      </div>
    </section>
  );
}
