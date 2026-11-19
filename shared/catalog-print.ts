import { catalogProduct } from "./catalog-product";
import type { CatalogProduct, ProductCatalog } from "./catalog-types";

export function mountCatalogPrint(container: HTMLElement, catalog: ProductCatalog): () => void {
  const section = document.createElement("section");
  section.className = "catalog-print-only";
  const products = new Map<string, CatalogProduct>();
  let previousLetter = "";
  for (const group of catalog.groups) {
    if (group.letter !== previousLetter) {
      const letter = document.createElement("h2");
      letter.textContent = group.letter;
      section.append(letter);
      previousLetter = group.letter;
    }
    const block = document.createElement("section"),
      heading = document.createElement("h3"),
      list = document.createElement("ul");
    block.className = "catalog-group";
    heading.textContent = group.title;
    for (const entry of group.entries) {
      const item = document.createElement("li"),
        label = document.createElement("strong");
      label.textContent = entry.label;
      item.append(label, document.createTextNode(" · "));
      const links = entry.products.length ? entry.products.map((product) => ({ label: product.title, href: product.href })) : [catalog.contact];
      for (const [index, value] of links.entries()) {
        const link = document.createElement("a");
        link.href = value.href;
        link.textContent = value.label;
        if (index) item.append(document.createTextNode(", "));
        item.append(link);
      }
      for (const product of entry.products) products.set(JSON.stringify(product), product);
      list.append(item);
    }
    block.append(heading, list);
    section.append(block);
  }
  const details = document.createElement("div");
  details.className = "catalog-products";
  details.append(...[...products.values()].map(catalogProduct));
  section.append(details);
  for (const image of section.querySelectorAll("img")) image.loading = "eager";
  container.append(section);
  return () => {
    section.remove();
  };
}
