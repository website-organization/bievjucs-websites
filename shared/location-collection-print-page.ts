import { collectionContent } from "./location-collection-content";
import { renderCollectionPaper } from "./location-collection-print-scene";
import type { CollectionBackground, CollectionRuntime, LocationCollection } from "./location-collection-types";

export async function prepareCollectionPaper(
  frame: HTMLIFrameElement,
  runtime: CollectionRuntime,
  data: LocationCollection,
  background: CollectionBackground,
  paper: string,
  orientation: string,
  percentage: number,
): Promise<void> {
  const doc = frame.contentDocument;
  if (!doc || !["A4", "letter"].includes(paper) || !["portrait", "landscape"].includes(orientation) || !(percentage >= 50 && percentage <= 150)) {
    throw new Error("Ungültige Druckeinstellungen");
  }
  const [short, long] = paper === "letter" ? [215.9, 279.4] : [210, 297];
  const [width, height] = orientation === "portrait" ? [short, long] : [long, short];
  frame.style.width = String(width) + "mm";
  frame.style.height = String(height) + "mm";
  doc.documentElement.lang = data.language;
  doc.title = data.title;
  const encoding = doc.createElement("meta");
  encoding.setAttribute("charset", "utf-8");
  doc.head.prepend(encoding);
  const style = doc.createElement("style");
  style.textContent = [
    `@page { size: ${paper} ${orientation}; margin: 0; }`,
    "*{box-sizing:border-box}html,body{margin:0;color:#172b42;font:12pt system-ui,sans-serif}",
    `body{width:${String(width)}mm;height:${String(height - 0.5)}mm;padding:8mm;display:flex;flex-direction:column;gap:3mm}`,
    "h1{font-size:17pt;line-height:1.15;margin:0}footer{font-size:9pt}a{color:inherit}",
    "main{position:relative;overflow:hidden;flex:1;min-height:0;background:#eee;print-color-adjust:exact}",
    "main img{position:absolute;max-width:none}svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}",
    "aside{position:absolute;bottom:2mm;left:2mm;font:8pt sans-serif}aside div{border:1px solid;border-top:0;background:white;text-align:center}",
  ].join("\n");
  doc.head.append(style);
  const title = doc.createElement("h1");
  title.textContent = data.title;
  const map = doc.createElement("main");
  map.setAttribute("aria-label", data.title);
  const credits = doc.createElement("footer");
  if (data.mapCredit) credits.append(data.mapCredit + " · ");
  credits.append(collectionContent(background.attribution));
  while (credits.lastElementChild?.matches("br") && credits.lastChild === credits.lastElementChild) credits.lastElementChild.remove();
  const library = doc.createElement("a");
  library.href = "https://leafletjs.com/";
  library.textContent = "Leaflet";
  credits.append(" · ", library);
  doc.body.append(title, map, credits);
  await doc.fonts.ready;
  await renderCollectionPaper(map, runtime.map, background, percentage);
}
