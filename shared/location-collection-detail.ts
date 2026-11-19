import { collectionButton, collectionContent } from "./location-collection-content";
import type { CollectionLocation, CollectionMessages } from "./location-collection-types";

export function collectionDetail(detail: HTMLElement, entry: CollectionLocation, messages: CollectionMessages, close: () => void): void {
  const title = document.createElement("h3"),
    heading = document.createElement("div"),
    content = document.createElement("div");
  title.textContent = entry.name;
  heading.className = "collection-detail-heading";
  heading.append(title);
  collectionButton(messages.close, close, heading, "close");
  content.className = "collection-detail-content";
  content.append(collectionContent(entry.content));
  const directions = document.createElement("a"),
    address = new URL("https://www.google.com/maps/dir/");
  address.searchParams.set("api", "1");
  address.searchParams.set("destination", String(entry.latitude) + "," + String(entry.longitude));
  directions.href = address.href;
  directions.textContent = messages.directions;
  directions.rel = "noopener noreferrer";
  directions.target = "_blank";
  directions.dataset.collectionAction = "directions";
  detail.dataset.collectionDetail = entry.id;
  detail.replaceChildren(heading, content, directions);
  detail.hidden = false;
}
