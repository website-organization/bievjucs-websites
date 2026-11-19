import { collectionTranslations } from "./location-collection-messages";
import type { CollectionMessages } from "./location-collection-types";

export function collectionMessages(language: string): CollectionMessages {
  const value = collectionTranslations[language.toLowerCase().split("-")[0]];
  if (!value) throw new Error("Die Originalsprache der Kartenbedienung wird noch nicht unterstützt");
  return value;
}
