import "./location-map.css";

export interface LocationMap {
  latitude: number;
  longitude: number;
  label: string;
}

export interface LocationMapMessages {
  load: string;
  privacy: string;
  title: string;
}

export function mountLocationMap(container: HTMLElement, location: LocationMap, messages: LocationMapMessages): () => void {
  const { latitude, longitude } = location;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 85 || Math.abs(longitude) > 179.98)
    throw new Error("Kartenstandort ist ungültig");
  if ([location.label, messages.load, messages.privacy, messages.title].some((value) => !value.trim())) throw new Error("Kartenbeschriftung fehlt");
  const source = new URL("https://www.openstreetmap.org/export/embed.html");
  const bounds = [longitude - 0.01, latitude - 0.006, longitude + 0.01, latitude + 0.006];
  source.searchParams.set("bbox", bounds.map((value) => Number(value.toFixed(6))).join(","));
  source.searchParams.set("layer", "mapnik");
  source.searchParams.set("marker", [latitude, longitude].join(","));
  const notice = document.createElement("p");
  notice.textContent = messages.privacy;
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = messages.load;
  const status = document.createElement("p");
  status.setAttribute("aria-live", "polite");
  status.textContent = location.label;
  container.classList.add("location-map");
  container.append(status, notice, button);
  let frame: HTMLIFrameElement | undefined;
  const load = (): void => {
    if (frame) return;
    frame = document.createElement("iframe");
    frame.title = messages.title;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = source.href;
    container.append(frame);
    button.remove();
    notice.remove();
  };
  button.addEventListener("click", load);
  return () => {
    button.removeEventListener("click", load);
    frame?.remove();
    button.remove();
    notice.remove();
    status.remove();
    container.classList.remove("location-map");
  };
}
