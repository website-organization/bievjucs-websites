export interface CollectionSearchResult {
  label: string;
  latitude: number;
  longitude: number;
  extent?: [number, number, number, number];
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Ungültige Ortsdaten");
  return value as Record<string, unknown>;
}

function coordinates(value: unknown, size: number): number[] {
  if (!Array.isArray(value) || value.length !== size || value.some((part) => typeof part !== "number" || !Number.isFinite(part))) {
    throw new Error("Ungültige Ortskoordinaten");
  }
  const result = value as number[];
  if (result.some((part, index) => Math.abs(part) > (index % 2 ? 85 : 180))) throw new Error("Ortskoordinaten außerhalb der Karte");
  return result;
}

export async function collectionSearchResults(response: Response): Promise<CollectionSearchResult[]> {
  if (!response.ok || !response.body || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Ortssuche nicht verfügbar");
  }
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let length = 0,
    text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 65536) throw new Error("Ortsantwort überschreitet ihre Inhaltsgrenze");
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
  const value = record(JSON.parse(text) as unknown);
  if (!Array.isArray(value.features) || value.features.length > 5) throw new Error("Ungültige Ortsmenge");
  return value.features.map((feature: unknown) => {
    const entry = record(feature),
      geometry = record(entry.geometry),
      properties = record(entry.properties);
    if (entry.type !== "Feature" || geometry.type !== "Point") throw new Error("Unbekannte Ortsgeometrie");
    const [longitude, latitude] = coordinates(geometry.coordinates, 2);
    const labels = ["name", "street", "housenumber", "postcode", "city", "state", "country"]
      .map((key) => properties[key])
      .filter((part): part is string => typeof part === "string" && Boolean(part.trim()));
    const label = [...new Set(labels)].join(", ");
    if (!label || label.length > 2000) throw new Error("Ungültiger Ortsname");
    const extent = properties.extent === undefined ? undefined : (coordinates(properties.extent, 4) as [number, number, number, number]);
    return { label, latitude, longitude, extent };
  });
}
