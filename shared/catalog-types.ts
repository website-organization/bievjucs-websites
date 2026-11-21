export interface CatalogProduct {
  href: string;
  title: string;
  description: string;
  action: string;
  image: { src: string; alt: string; maxWidth?: number; maxHeight?: number; mobileSize?: [number, number] };
}

export interface CatalogEntry {
  id: string;
  label: string;
  anchors: { trigger: string | null; panel: string | null };
  products: CatalogProduct[];
}

export interface CatalogDisclosure {
  details: HTMLDetailsElement;
  summary: HTMLElement;
  panel: HTMLElement;
  prepare: () => void;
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
