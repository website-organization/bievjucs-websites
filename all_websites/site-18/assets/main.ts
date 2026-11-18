import { setupMap } from "./map";

const practiceImage = new URL("./praxis.jpg", import.meta.url).href;
const medicalCenterImage = new URL("./aerztehaus.png", import.meta.url).href;
const germanFlag = new URL("./de.gif", import.meta.url).href;
const englishFlag = new URL("./uk.gif", import.meta.url).href;

const inPages = location.pathname.includes("/pages/");
const base = inPages ? "../" : "./";
const page = document.body.dataset.page;
const routes = [
  ["willkommen", "Willkommen", "pages/page-7.html"],
  ["die-praxis", "Die Praxis", "pages/page-2.html"],
  ["rheumatologie", "Rheumatologie", "pages/page-3.html"],
  ["anfahrt", "Anfahrt", "pages/page-4.html"],
  ["impressum", "Impressum", "pages/page-5.html"],
  ["datenschutz", "Datenschutz", "pages/page-6.html"],
];
const navigation = routes
  .map(([id, label, path]) => {
    const current = id === page ? ' aria-current="page"' : "";
    return `<li><a href="${base}${path}"${current}>${label}</a></li>`;
  })
  .join("");
const header = document.querySelector<HTMLElement>("#header");
if (header)
  header.innerHTML = `
  <a class="skip" href="#skipNavigation7">Navigation überspringen</a>
  <div class="header-top">
    <a class="brand" href="${base}index.html">
      <img id="logo_rheumapraxis" src="${practiceImage}" alt="Rheumapraxis Mönchengladbach" />
    </a>
    <div class="identity">
      <div id="doktor">Dr. Markus Vollmer</div>
      <div id="titel">Schwerpunktpraxis Rheumatologie</div>
    </div>
    <div class="contact">
      <div id="kontakt">Rathenaustr. 6-8 - 41061 Mönchengladbach</div>
      <div id="termine">Termine: (+49) 0 21 61 / 46 66 80</div>
      <div id="termine_mail"><a href="mailto:info@rheumapraxis-mg.de">info@rheumapraxis-mg.de</a></div>
    </div>
    <div class="header-end">
      <img id="logo_aerztehaus" src="${medicalCenterImage}" alt="Ärztehaus Mönchengladbach" />
      <div id="flaggen">
        <img src="${germanFlag}" alt="Deutsch" />
        <img src="${englishFlag}" alt="English" />
      </div>
    </div>
  </div>
  <nav aria-label="Hauptnavigation"><ul>${navigation}</ul></nav>
  <span id="skipNavigation7" tabindex="-1"></span>
`;
const sidebar = document.querySelector<HTMLElement>("#right");
if (sidebar)
  sidebar.innerHTML = `
  <div class="hours">
    <p class="eyebrow">Aktuelles</p>
    <h2>Sprechstundenzeiten:</h2>
    <p class="doctor-name">Dr. med. M.A. Vollmer</p>
    <dl>
      <div><dt>Mo.-Fr.</dt><dd>9.00 - 12.00 Uhr</dd></div>
      <div><dt>Mo. Di. Do.</dt><dd>14.00 - 17.00 Uhr</dd></div>
    </dl>
    <p class="appointment">nach Vereinbarung</p>
  </div>
  <div id="panowelt-220">
    <a class="tour-link" href="${base}pages/page-2.html">Starten <span aria-hidden="true">↗</span></a>
  </div>
`;

setupMap();
