export interface InteractionImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  maxWidth: number;
  maxHeight: number;
}

export interface NavigationLink {
  id: string;
  label: string;
  href: string;
  image?: InteractionImage;
  language?: string;
}

export interface NavigationEntry extends NavigationLink {
  children: NavigationEntry[];
}

export interface NavigationDefinition {
  entries: NavigationEntry[];
  languages: NavigationLink[];
  current: string;
  language: string;
}

export interface NavigationMessages {
  label: string;
  menu: string;
  subpages: string;
  languages: string;
}

export interface SlideshowDefinition {
  slides: { id: string; images: (InteractionImage & { href?: string; information: string })[] }[];
  autoplayMilliseconds: number;
  initialIndex: number;
}

export interface SlideshowMessages {
  label: string;
  gallery: string;
  slide: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  information: string;
}
