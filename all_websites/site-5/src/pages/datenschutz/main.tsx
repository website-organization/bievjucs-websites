import { Link } from "react-router-dom";
import text32 from "../../../source-texts/page-10/text-32";
import text33 from "../../../source-texts/page-10/text-33";
import text34 from "../../../source-texts/page-10/text-34";
import text35 from "../../../source-texts/page-10/text-35";
import text36 from "../../../source-texts/page-10/text-36";
import text37 from "../../../source-texts/page-10/text-37";
import text38 from "../../../source-texts/page-10/text-38";
import text39 from "../../../source-texts/page-10/text-39";
import text40 from "../../../source-texts/page-10/text-40";
import text41 from "../../../source-texts/page-10/text-41";
import text42 from "../../../source-texts/page-10/text-42";
import text43 from "../../../source-texts/page-10/text-43";
import text44 from "../../../source-texts/page-10/text-44";
import text45 from "../../../source-texts/page-10/text-45";
import text46 from "../../../source-texts/page-10/text-46";
import text47 from "../../../source-texts/page-10/text-47";
import IntegrationNotes from "./IntegrationNotes";
import "./styles.css";

export default function Datenschutz() {
  return (
    <main id="hauptinhalt" className="privacy-page" tabIndex={-1}>
      <header className="privacy-heading">
        <p className="privacy-eyebrow">Manu’s Nail Art · Rechtliches</p>
        <h1>{text33}</h1>
        <p>{text32}</p>
        <nav aria-label="Datenschutzabschnitte" className="privacy-contents">
          <a href="#grundlagen">Grundlagen</a>
          <a href="#personenbezogene-daten">{text37}</a>
          <a href="#anfragen">Anfragen und externe Dienste</a>
          <a href="#facebook">Facebook</a>
          <a href="#auskunft">{text46}</a>
        </nav>
      </header>
      <section id="grundlagen" aria-label="Grundlagen zum Datenschutz">
        <p>{text34}</p>
        <p>{text35}</p>
        <p>{text36}</p>
      </section>
      <section id="personenbezogene-daten" aria-labelledby="daten-titel">
        <h2 id="daten-titel">{text37}</h2>
        <p>{text38}</p>
      </section>
      <IntegrationNotes />
      <section id="facebook" aria-labelledby="facebook-titel">
        <h2 id="facebook-titel">{text39}</h2>
        <p>
          Die Empfehlungsfunktion steht auf <Link to="/ueber-mich.html">Über mich</Link> zur Verfügung. Erst durch bewusstes Laden wird eine
          Verbindung zu Facebook hergestellt. Dabei erhält Facebook Verbindungsdaten wie Ihre IP-Adresse und Informationen zum aufgerufenen Inhalt.
          Wenn Sie bei Facebook angemeldet sind, kann Facebook die Nutzung Ihrem Konto zuordnen. Facebook kann dabei Cookies verwenden. Eine aktive
          Empfehlung erfolgt über das geladene Facebook-Plugin.
        </p>
        <p>
          Sie können die Einbettung dort wieder schließen; bereits übermittelte Daten werden dadurch nicht zurückgerufen. Der einfache
          Facebook-Profillink im Footer lädt hier kein Plugin. Erst beim Öffnen verlassen Sie diese Website. Die folgenden unveränderten
          Originalhinweise beschreiben die frühere Einbindung einschließlich damaliger Anbieterangaben. Für die neue Einbindung gilt der vorstehende
          Hinweis zum bewussten Laden.
        </p>
        <div className="privacy-original">
          <h3>Vorhandene Hinweise zur ursprünglichen Facebook-Einbindung</h3>
          <p>{text40}</p>
          <p>{text41}</p>
          <p>{text42}</p>
        </div>
        <p>
          {text43} <a href={text44}>{text44}</a>
          {text45}
        </p>
      </section>
      <section id="auskunft" aria-labelledby="auskunft-titel">
        <h2 id="auskunft-titel">{text46}</h2>
        <p>{text47}</p>
        <p>
          Die Kontaktdaten der Anbieterin finden Sie im <Link to="/impressum.html">Impressum</Link>. Sie erreichen Manuela Fellberg auch per{" "}
          <a href="mailto:mfellberg1963@aol.com">E-Mail</a>.
        </p>
      </section>
    </main>
  );
}
