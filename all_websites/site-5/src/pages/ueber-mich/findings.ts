export const implementationFindings = [
  {
    status: "DOCUMENTED",
    owner: "IMPLEMENTATION",
    subject: "Lokale Wunschschriften fehlen",
    detail: "Keine lokalen Schriftdateien vorhanden. Georgia und system-ui als erlaubte Fallbacks verwendet.",
  },
  {
    status: "OPEN",
    owner: "IMPLEMENTATION",
    subject: "Umsatzsteuerstatus vor Veröffentlichung klären",
    detail: "AboutMe.html nennt ausgewiesene Mehrwertsteuer, der Originalfooter Kleinunternehmerstatus ohne Umsatzsteuer.",
    nextAction: "Verbindlichen Status mit der Anbieterin klären und Über mich, Impressum und Footer konsistent anpassen.",
    originalReferences: ["AboutMe.html: Text 11", "AboutMe.html: Texte 46 und 47"],
  },
  {
    status: "DOCUMENTED",
    owner: "IMPLEMENTATION",
    subject: "Facebook",
    detail: "Empfehlungsfunktion bewusst ladbar mit Datenschutzhinweisen. Externe Dienstantwort nicht geprüft.",
  },
  {
    status: "DOCUMENTED",
    owner: "IMPLEMENTATION",
    subject: "Originalfavicon nicht verfügbar",
    detail: "Originalziel images/logo/logoicon.png: HTTP 404. Freigegebenes Ersatzfavicon im gemeinsamen Rahmen vorgesehen.",
  },
  {
    status: "DOCUMENTED",
    owner: "IMPLEMENTATION",
    subject: "Formularzuordnung",
    detail: "Kein Formular auf Über mich zugeordnet. customer_form ist vorhanden; Zustellung wurde nicht geprüft.",
  },
];
