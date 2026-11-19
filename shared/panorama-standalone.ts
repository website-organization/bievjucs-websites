export function fitStandalonePanorama(container: HTMLElement): () => void {
  const ignored = new Set(["SCRIPT", "STYLE", "LINK", "TEMPLATE"]);
  const standalone =
    container.parentElement === document.body &&
    [...document.body.children].every(
      (element) => element === container || (element instanceof HTMLElement && element.hidden) || ignored.has(element.tagName),
    );
  if (!standalone || container.classList.contains("panorama-standalone")) return () => undefined;
  container.classList.add("panorama-standalone");
  return () => container.classList.remove("panorama-standalone");
}
