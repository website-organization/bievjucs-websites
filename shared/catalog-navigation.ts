import type { CatalogDisclosure, CatalogEntry } from "./catalog-types";

export function validateCatalogAnchors(entries: CatalogEntry[]): void {
  const known = new Set<string>();
  for (const entry of entries) {
    if (!entry.anchors || Object.keys(entry.anchors).sort().join() !== "panel,trigger") throw new Error("Originale Katalogsprungziele fehlen");
    for (const identifier of [entry.anchors.trigger, entry.anchors.panel]) {
      if (identifier === null) continue;
      if (
        typeof identifier !== "string" ||
        !/^[^\s]{1,128}$/u.test(identifier) ||
        [...identifier].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
      )
        throw new Error("Ungültiges originales Katalogsprungziel");
      if (known.has(identifier) || document.getElementById(identifier)) throw new Error("Originales Katalogsprungziel ist nicht eindeutig");
      known.add(identifier);
    }
  }
}

export function bindCatalogNavigation(records: CatalogDisclosure[]): () => void {
  const name = "catalog-" + crypto.randomUUID();
  let disposed = false;
  const select = (record: CatalogDisclosure, open: boolean): void => {
    for (const other of records) if (other !== record) other.details.open = false;
    record.details.open = open;
    if (open) record.prepare();
  };
  const listeners = records.map((record) => {
    record.details.setAttribute("name", name);
    const clicked = (event: Event): void => {
      event.preventDefault();
      select(record, !record.details.open);
    };
    const toggled = (): void => {
      if (record.details.open) record.prepare();
    };
    record.summary.addEventListener("click", clicked);
    record.details.addEventListener("toggle", toggled);
    return { record, clicked, toggled };
  });
  const reveal = (): void => {
    if (disposed || !location.hash) return;
    let identifier: string;
    try {
      identifier = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const record = records.find((entry) => entry.summary.id === identifier || entry.panel.id === identifier);
    if (!record?.details.isConnected) return;
    select(record, true);
    const target = record.summary.id === identifier ? record.summary : record.panel;
    target.scrollIntoView({ block: "start" });
  };
  window.addEventListener("hashchange", reveal);
  queueMicrotask(reveal);
  return () => {
    disposed = true;
    window.removeEventListener("hashchange", reveal);
    for (const { record, clicked, toggled } of listeners) {
      record.summary.removeEventListener("click", clicked);
      record.details.removeEventListener("toggle", toggled);
    }
  };
}
