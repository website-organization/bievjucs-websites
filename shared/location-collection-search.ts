import { collectionButton } from "./location-collection-content";
import { collectionSearchResults } from "./location-collection-search-data";
import type { CollectionMessages, CollectionRuntime, LocationCollection } from "./location-collection-types";

export function mountCollectionSearch(
  parent: HTMLElement,
  status: HTMLElement,
  runtime: CollectionRuntime,
  data: LocationCollection,
  messages: CollectionMessages,
): () => void {
  const form = document.createElement("form"),
    label = document.createElement("label"),
    input = document.createElement("input");
  form.className = "collection-search";
  form.setAttribute("role", "search");
  form.setAttribute("aria-label", messages.search);
  label.append(document.createTextNode(messages.search), input);
  input.type = "search";
  input.required = true;
  input.maxLength = 200;
  input.autocomplete = "off";
  const submit = document.createElement("button"),
    results = document.createElement("ul");
  submit.type = "submit";
  submit.textContent = messages.searchButton;
  results.className = "collection-search-results";
  results.setAttribute("aria-label", messages.search);
  results.hidden = true;
  form.append(label, submit, results);
  parent.append(form);
  let pending: AbortController | undefined,
    disposed = false;
  const search = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();
    pending?.abort();
    const request = new AbortController();
    pending = request;
    results.replaceChildren();
    results.hidden = true;
    const query = input.value.trim();
    if (!query || query.length > 200) return;
    form.setAttribute("aria-busy", "true");
    status.textContent = "";
    const timeout = setTimeout(() => request.abort(), 12000);
    try {
      const address = new URL("https://photon.komoot.io/api/");
      address.searchParams.set("q", query);
      address.searchParams.set("limit", "5");
      const language = data.language.toLowerCase().split("-")[0];
      if (["de", "en", "fr"].includes(language)) address.searchParams.set("lang", language);
      const response = await fetch(address, { signal: request.signal, credentials: "omit", referrerPolicy: "no-referrer" });
      const places = await collectionSearchResults(response);
      if (disposed || pending !== request) return;
      status.textContent = places.length ? "" : messages.nothingFound;
      for (const place of places) {
        const item = document.createElement("li");
        collectionButton(
          place.label,
          () => {
            if (place.extent) {
              const [west, north, east, south] = place.extent;
              runtime.map.fitBounds(
                [
                  [south, west],
                  [north, east],
                ],
                { padding: [24, 24], maxZoom: 16 },
              );
            } else runtime.map.setView([place.latitude, place.longitude], 14);
            results.hidden = true;
            input.value = place.label.slice(0, 200);
            runtime.map.getContainer().focus();
          },
          item,
        );
        results.append(item);
      }
      results.hidden = !places.length;
    } catch {
      if (!disposed && pending === request) status.textContent = messages.searchError;
    } finally {
      clearTimeout(timeout);
      if (pending === request) form.removeAttribute("aria-busy");
    }
  };
  const submitSearch = (event: SubmitEvent): void => {
    void search(event);
  };
  form.addEventListener("submit", submitSearch);
  return () => {
    disposed = true;
    pending?.abort();
    form.removeEventListener("submit", submitSearch);
    form.remove();
  };
}
