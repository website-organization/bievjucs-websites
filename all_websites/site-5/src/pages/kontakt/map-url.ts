export type MapPosition = { lat: number; lng: number; zoom: number };
export const studio = { lat: 48.31051, lng: 11.66405, zoom: 15 };
export const mapsLink = "https://maps.google.com/maps?q=Manus+Nail+Art+Dietersheimer+Strasse+14b+Neufahrn";

export function mapUrl(position: MapPosition, satellite: boolean) {
  const params = new URLSearchParams({
    q: "Manus Nail Art Dietersheimer Strasse 14b Neufahrn",
    ll: position.lat + "," + position.lng,
    z: String(position.zoom),
    t: satellite ? "k" : "m",
    output: "embed",
    hl: "de",
  });
  return "https://maps.google.com/maps?" + params.toString();
}

export const streetViewUrl = "https://maps.google.com/maps?layer=c&cbll=48.310510,11.664050&cbp=12,0,0,0,0&output=svembed&hl=de";

export function moveMap(position: MapPosition, dx: number, dy: number): MapPosition {
  const scale = 256 * 2 ** position.zoom;
  const radians = (position.lat * Math.PI) / 180;
  const y = (0.5 - Math.log(Math.tan(Math.PI / 4 + radians / 2)) / (2 * Math.PI)) * scale;
  const nextY = Math.max(0, Math.min(scale, y - dy));
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * nextY) / scale))) * 180) / Math.PI;
  const lng = ((((position.lng - (dx * 360) / scale + 180) % 360) + 360) % 360) - 180;
  return { ...position, lat, lng };
}
