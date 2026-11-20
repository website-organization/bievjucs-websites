import { preparedPanoramaInformation } from "./panorama-content";
import type { PanoramaTour } from "./panorama-types";

export function panoramaInformationImages(container: HTMLElement, tour: PanoramaTour): () => void {
  const images = preparedPanoramaInformation(tour)?.content.querySelectorAll("img");
  if (!images?.length) return () => undefined;
  const information = document.createElement("div");
  information.className = "panorama-information-images";
  for (const image of images) information.append(image);
  container.append(information);
  return () => information.remove();
}
