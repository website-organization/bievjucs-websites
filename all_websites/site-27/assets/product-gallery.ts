const viewer = document.createElement("dialog");
viewer.className = "image-viewer";
viewer.setAttribute("aria-label", "Produktbild");
const closeButton = document.createElement("button");
closeButton.type = "button";
closeButton.textContent = "×";
closeButton.setAttribute("aria-label", "Schließen");
const preview = document.createElement("img");
viewer.append(closeButton, preview);
document.body.append(viewer);
closeButton.addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event: MouseEvent) => {
  if (event.target === viewer) viewer.close();
});
document.querySelectorAll<HTMLAnchorElement>(".detail-gallery a, .detail-product figure a").forEach((link) => {
  link.addEventListener("click", (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const source = link.querySelector<HTMLImageElement>("img");
    if (!source) return;
    event.preventDefault();
    preview.src = source.src;
    preview.alt = source.alt;
    viewer.showModal();
  });
});
