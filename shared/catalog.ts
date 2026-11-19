import "./catalog.css";
import { catalogProduct, localCatalogAddress } from "./catalog-product";
import { bindCatalogNavigation, validateCatalogAnchors } from "./catalog-navigation";
import { mountCatalogPrint } from "./catalog-print";
import type { CatalogDisclosure, ProductCatalog } from "./catalog-types";

export function mountCatalog(container: HTMLElement, catalog: ProductCatalog): () => void {
  const entries = catalog.groups.flatMap((group) => group.entries);
  if (!entries.length || entries.length > 512 || new Set(entries.map((entry) => entry.id)).size !== entries.length)
    throw new Error("Produktkatalog benötigt eindeutige begrenzte Anwendungsfälle");
  if (!catalog.contact.label.trim()) throw new Error("Kontaktbeschriftung fehlt");
  validateCatalogAnchors(entries);
  const contact = localCatalogAddress(catalog.contact.href);
  for (const entry of entries) {
    if (!/^[a-z0-9][a-z0-9_-]{0,127}$/i.test(entry.id)) throw new Error("Anwendungsfall benötigt eine eindeutige Kennung");
    for (const product of entry.products) {
      if ([product.title, product.description, product.action].some((value) => !value.trim())) throw new Error("Produktbeschriftung fehlt");
      localCatalogAddress(product.href);
      localCatalogAddress(product.image.src);
    }
  }
  const content = document.createElement("div");
  content.className = "product-catalog";
  const screen = document.createElement("div");
  screen.className = "catalog-screen";
  content.append(screen);
  const disclosures: CatalogDisclosure[] = [];
  let previousLetter = "";
  for (const group of catalog.groups) {
    if (!group.letter.trim() || !group.title.trim()) throw new Error("Kataloggruppe benötigt ihre Originalbeschriftung");
    if (group.letter !== previousLetter) {
      const letter = document.createElement("h2");
      letter.textContent = group.letter;
      letter.className = "catalog-letter";
      screen.append(letter);
      previousLetter = group.letter;
    }
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = group.title;
    section.className = "catalog-group";
    section.append(heading);
    for (const entry of group.entries) {
      if (!entry.label.trim() || entry.products.length > 32) throw new Error("Anwendungsfall benötigt gültige Originaldaten");
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      const panel = document.createElement("div");
      summary.textContent = entry.label;
      if (entry.anchors.trigger) summary.id = entry.anchors.trigger;
      if (entry.anchors.panel) panel.id = entry.anchors.panel;
      summary.dataset.sourceCatalogTrigger = entry.id;
      panel.dataset.sourceCatalog = entry.id;
      panel.className = "catalog-products";
      let prepared = false;
      const prepare = (): void => {
        if (prepared) return;
        if (entry.products.length) panel.append(...entry.products.map(catalogProduct));
        else {
          const link = document.createElement("a");
          link.href = contact;
          link.textContent = catalog.contact.label;
          panel.append(link);
        }
        prepared = true;
      };
      details.append(summary, panel);
      disclosures.push({ details, summary, panel, prepare });
      section.append(details);
    }
    screen.append(section);
  }
  container.append(content);
  const removeNavigation = bindCatalogNavigation(disclosures);
  const removePrint = mountCatalogPrint(content, catalog);
  return () => {
    removeNavigation();
    removePrint();
    content.remove();
  };
}
