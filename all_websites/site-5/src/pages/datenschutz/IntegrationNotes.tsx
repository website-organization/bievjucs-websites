import { Link } from "react-router-dom";

export default function IntegrationNotes() {
  return (
    <section id="anfragen" aria-labelledby="integrationen-titel" className="privacy-integrations">
      <h2 id="integrationen-titel">Anfragen und externe Dienste</h2>
      <h3>Terminwunsch und Kontakt</h3>
      <p>
        Für eine Terminanfrage werden Ihr Name, Ihre Telefonnummer und Ihr Terminwunsch verarbeitet, damit Manuela Fellberg Ihre Anfrage beantworten
        und einen Termin mit Ihnen abstimmen kann. Bitte geben Sie nur die für Ihre Anfrage erforderlichen Informationen an.
      </p>
      <p>
        Beim Absenden werden Ihre Angaben an den zentralen Versanddienst unter kunden.bievjucs-websites.de übertragen und für die Weiterleitung an die
        Anbieterin unter mfellberg1963@aol.com verarbeitet. Die Übertragung erfolgt erst beim Absenden des Formulars. Eine Bestätigung der Annahme der
        Anfrage ist noch keine Terminbestätigung.
      </p>
      <p>
        Die Verarbeitung erfolgt zur Bearbeitung Ihrer Anfrage und zur Vorbereitung eines möglichen Vertrags. Die Angaben werden nur so lange
        benötigt, wie es dieser Zweck und gesetzliche Aufbewahrungspflichten erfordern. Für Fragen zur Verarbeitung wenden Sie sich bitte an die
        Anbieterin im <Link to="/impressum.html">Impressum</Link>.
      </p>
      <h3>Google Maps und Street View</h3>
      <p>
        Auf der <Link to="/kontakt.html#anfahrt">Kontaktseite</Link> können Sie die Anfahrt mit Google Maps ansehen. Die Ansichten Karte, Satellit und
        Street View werden von Google bereitgestellt. Beim bewussten Laden der Einbettung verbindet sich Ihr Browser mit Google; dabei werden
        insbesondere Ihre IP-Adresse und technische Verbindungsdaten übermittelt. Die weitere Bedienung erfolgt im Google-Inhalt. Wenn Sie die Karte
        nicht laden möchten, können Sie die Anschrift ohne Einbettung lesen.
      </p>
      <p>
        Der Link „In Google Maps öffnen“ führt direkt zum externen Google-Dienst. Weitere Informationen finden Sie in der{" "}
        <a href="https://policies.google.com/privacy?hl=de">Datenschutzerklärung von Google</a>.
      </p>
      <p>
        Auf dieser Datenschutzseite werden weder eine Karte noch ein Facebook-Plugin geladen. Hinweise in den Originaltexten zu Bestellungen,
        Gästebüchern, Foren oder Kommentaren bedeuten nicht, dass solche Funktionen auf dieser Website angeboten werden.
      </p>
    </section>
  );
}
