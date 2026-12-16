import text19 from "../../../source-texts/page-10/text-19";
import text20 from "../../../source-texts/page-10/text-20";
import text21 from "../../../source-texts/page-10/text-21";
import text22 from "../../../source-texts/page-10/text-22";
import text23 from "../../../source-texts/page-10/text-23";
import text24 from "../../../source-texts/page-10/text-24";
import text25 from "../../../source-texts/page-10/text-25";
import text26 from "../../../source-texts/page-10/text-26";
import text27 from "../../../source-texts/page-10/text-27";
import text28 from "../../../source-texts/page-10/text-28";
import text29 from "../../../source-texts/page-10/text-29";
import text30 from "../../../source-texts/page-10/text-30";
import text31 from "../../../source-texts/page-10/text-31";
import text36 from "../../../source-texts/page-10/text-36";
import text48 from "../../../source-texts/page-10/text-48";
import text49 from "../../../source-texts/page-10/text-49";
import text57 from "../../../source-texts/page-10/text-57";

const liability = [
  { title: text24, body: text25 },
  { title: text26, body: text27 },
  { title: text28, body: text29 },
  { title: text30, body: text31 },
];

export default function LegalSections() {
  return (
    <>
      <section id="copyright" aria-labelledby="copyright-title">
        <h2 id="copyright-title">{text19}</h2>
        <p>{text20}</p>
        <p className="historical-copyright">Historischer Copyright-Vermerk der Originalwebsite: {text57}</p>
      </section>
      <section id="preisirrtum" aria-labelledby="price-title">
        <h2 id="price-title">{text21}</h2>
        <p>{text22}</p>
      </section>
      <section id="haftung" aria-labelledby="liability-title">
        <h2 id="liability-title">{text23}</h2>
        {liability.map(({ title, body }) => (
          <section key={title} className="liability-part">
            <h3>{title}</h3>
            <p>{body}</p>
          </section>
        ))}
      </section>
      <section aria-labelledby="contact-use-title">
        <h2 id="contact-use-title">Verwendung der Kontaktdaten</h2>
        <p>{text36}</p>
      </section>
      <section id="bildquellen" aria-labelledby="sources-title">
        <h2 id="sources-title">{text48}</h2>
        <p>{text49}</p>
      </section>
    </>
  );
}
