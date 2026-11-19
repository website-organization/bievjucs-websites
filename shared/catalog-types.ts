export interface CatalogProduct {
  href: string;
  title: string;
  description: string;
  action: string;
  image: { src: string; alt: string };
}

export interface CatalogEntry {
  id: string;
  label: string;
  products: CatalogProduct[];
}

export interface CatalogGroup {
  letter: string;
  title: string;
  entries: CatalogEntry[];
}

export interface ProductCatalog {
  groups: CatalogGroup[];
  contact: { href: string; label: string };
}
