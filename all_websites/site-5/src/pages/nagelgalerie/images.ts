import { images0 } from "./images-0";
import { images1 } from "./images-1";
import { images2 } from "./images-2";
import { images3 } from "./images-3";
import { images4 } from "./images-4";
import { images5 } from "./images-5";

const descriptions: Record<string, string> = {
  "nails146.jpg": "Mehrfarbige Nailart in Pink, Orange und Grün mit dekorativen Linien und Steinchen",
  "nails131.jpg": "Mehrfarbig dekorierte Nagelspitzen mit gelben, roten und dunklen Mustern",
  "nails045.jpg": "Goldfarbene Glitzernägel mit weißen Linien und dunklen Akzenten",
  "nails051.jpg": "Violette Nagelspitzen mit Glitzer und geschwungenen Linien",
};
const originals = [...images0, ...images1, ...images2, ...images3, ...images4, ...images5].map(([src, width, height, name], sourceIndex) => ({
  src,
  width,
  height,
  name,
  sourceIndex,
  alt: descriptions[name] ?? `Nagelarbeit – Beispiel ${sourceIndex + 1}`,
}));
const highlighted = [0, 23, 86, 92];
export const galleryImages = [...highlighted.map((index) => originals[index]), ...originals.filter((_, index) => !highlighted.includes(index))];
