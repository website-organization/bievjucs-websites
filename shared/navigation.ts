import "./navigation.css";
import { interactionAddress, interactionImage } from "./site-interaction-image";
import type { NavigationDefinition, NavigationEntry, NavigationLink, NavigationMessages } from "./site-interaction-types";

export function mountNavigation(container: HTMLElement, definition: NavigationDefinition, messages: NavigationMessages): () => void {
  if (!definition.entries.length || [messages.label, messages.menu, messages.subpages, messages.languages].some((value) => !value.trim()))
    throw new Error("Vollständige lokalisierte Navigation fehlt");
  const root = document.createElement("nav");
  root.className = "source-navigation";
  root.setAttribute("aria-label", messages.label);
  root.lang = definition.language;
  const current = new URL(interactionAddress(definition.current));
  const identifiers = new Set<string>();
  const link = (entry: NavigationLink): HTMLAnchorElement => {
    if (!entry.id.trim() || !entry.label.trim() || identifiers.has(entry.id) || identifiers.size >= 1024)
      throw new Error("Navigation benötigt ihre eindeutigen begrenzten Originalpositionen");
    identifiers.add(entry.id);
    const element = document.createElement("a");
    element.href = interactionAddress(entry.href);
    element.dataset.sourceNavigation = entry.id;
    if (entry.image) element.append(interactionImage({ ...entry.image, alt: "" }));
    const label = document.createElement("span");
    label.textContent = entry.label;
    element.append(label);
    if (entry.language) {
      if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u.test(entry.language)) throw new Error("Ursprüngliche Sprachkennung ist ungültig");
      element.lang = element.hreflang = entry.language;
      if (entry.language === definition.language) element.setAttribute("aria-current", "true");
    } else {
      const destination = new URL(element.href);
      const canonical = (pathname: string): string => pathname.replace(/\/index\.html$/u, "/");
      if (destination.origin === current.origin && canonical(destination.pathname) === canonical(current.pathname))
        element.setAttribute("aria-current", "page");
    }
    return element;
  };
  const menu = document.createElement("details");
  menu.className = "source-navigation-menu";
  const summary = document.createElement("summary");
  summary.textContent = messages.menu;
  menu.append(summary);
  const branch = (entries: NavigationEntry[], depth: number): HTMLUListElement => {
    if (depth > 16) throw new Error("Ursprüngliche Navigation überschreitet ihre begrenzte Hierarchie");
    const list = document.createElement("ul");
    for (const entry of entries) {
      const item = document.createElement("li");
      item.append(link(entry));
      if (entry.children.length) {
        item.className = "source-navigation-branch";
        const details = document.createElement("details");
        const disclosure = document.createElement("summary");
        disclosure.textContent = "▾";
        disclosure.setAttribute("aria-label", `${messages.subpages}: ${entry.label}`);
        details.append(disclosure, branch(entry.children, depth + 1));
        item.append(details);
      }
      list.append(item);
    }
    return list;
  };
  menu.append(branch(definition.entries, 0));
  root.append(menu);
  if (definition.languages.length) {
    const languages = document.createElement("ul");
    languages.className = "source-navigation-languages";
    languages.setAttribute("aria-label", messages.languages);
    for (const entry of definition.languages) {
      const item = document.createElement("li");
      item.append(link(entry));
      languages.append(item);
    }
    root.append(languages);
  }
  const desktop = matchMedia("(min-width: 56rem)");
  const resized = (): void => {
    menu.open = desktop.matches;
    fit();
  };
  const fit = (): void => {
    for (const details of menu.querySelectorAll("details[open]")) {
      const panel = details.querySelector<HTMLElement>(":scope > ul");
      if (!panel) continue;
      panel.style.left = "0px";
      if (!desktop.matches) continue;
      const bounds = panel.getBoundingClientRect();
      const shift = bounds.left < 8 ? 8 - bounds.left : Math.min(0, innerWidth - 8 - bounds.right);
      panel.style.left = `${String(shift)}px`;
    }
  };
  const outside = (event: PointerEvent): void => {
    if (!(event.target instanceof Node) || root.contains(event.target)) return;
    for (const details of menu.querySelectorAll("details")) details.open = false;
    menu.open = desktop.matches;
  };
  const close = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    for (const details of menu.querySelectorAll("details")) details.open = false;
    menu.open = desktop.matches;
    if (!desktop.matches) summary.focus();
  };
  desktop.addEventListener("change", resized);
  window.addEventListener("resize", fit);
  document.addEventListener("pointerdown", outside);
  root.addEventListener("toggle", fit, true);
  root.addEventListener("keydown", close);
  resized();
  const initialContent = [...container.childNodes];
  container.replaceChildren(root);
  return () => {
    desktop.removeEventListener("change", resized);
    window.removeEventListener("resize", fit);
    document.removeEventListener("pointerdown", outside);
    root.removeEventListener("toggle", fit, true);
    root.removeEventListener("keydown", close);
    container.replaceChildren(...initialContent);
  };
}
