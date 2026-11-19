const fallbackMessages: Record<string, string> = {
  de: "Dieser Kartenhintergrund ist derzeit nicht erreichbar. Die OpenStreetMap-Standardkarte wird angezeigt.",
  en: "This map background is currently unavailable. The standard OpenStreetMap background is shown.",
  fr: "Ce fond de carte est indisponible. Le fond OpenStreetMap standard est affiché.",
  es: "Este fondo del mapa no está disponible. Se muestra el fondo estándar de OpenStreetMap.",
  ru: "Этот фон карты недоступен. Показана стандартная карта OpenStreetMap.",
};

export function collectionFallbackMessage(language: string): string {
  const message = fallbackMessages[language.toLowerCase().split("-")[0]];
  if (!message) throw new Error("Kartenrückmeldung benötigt die Originalsprache");
  return message;
}
