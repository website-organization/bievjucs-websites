import type { CatalogProduct } from "./catalog-types";

export function localCatalogAddress(value: string): string {
  const url = new URL(value, location.href);
  if (url.origin !== location.origin || url.username || url.password || !["https:", "http:"].includes(url.protocol))
    throw new Error("Produktkatalog benötigt eigene verifizierte Ziele");
  return url.href;
}

export function catalogProduct(product: CatalogProduct): HTMLElement {
  const article = document.createElement("article");
  article.className = "catalog-product";
  const href = localCatalogAddress(product.href);
  const link = (text: string, className = ""): HTMLAnchorElement => {
    const element = document.createElement("a");
    element.href = href;
    element.textContent = text;
    element.className = className;
    return element;
  };
  const image = document.createElement("img");
  image.src = localCatalogAddress(product.image.src);
  image.alt = product.image.alt || product.title;
  image.loading = "lazy";
  image.decoding = "async";
  const { maxWidth, maxHeight } = product.image;
  if (maxWidth !== undefined || maxHeight !== undefined) {
    if (
      typeof maxWidth !== "number" ||
      typeof maxHeight !== "number" ||
      !Number.isFinite(maxWidth) ||
      !Number.isFinite(maxHeight) ||
      maxWidth <= 0 ||
      maxHeight <= 0
    )
      throw new Error("Produktbild benötigt gültige Original-Darstellungsgrenzen");
    image.style.maxWidth = `min(100%, ${maxWidth}px)`;
    image.style.maxHeight = `min(12rem, ${maxHeight}px)`;
  }
  const imageLink = link("", "catalog-product-image");
  imageLink.append(image);
  const title = document.createElement("h4");
  title.append(link(product.title));
  article.append(imageLink, title, link(product.description, "catalog-product-description"), link(product.action, "catalog-product-action"));
  return article;
}
