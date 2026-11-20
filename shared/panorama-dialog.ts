export function fitPanoramaDialog(dialog: HTMLDialogElement): void {
  const embedding = window.frameElement;
  if (embedding?.tagName !== "IFRAME") return;
  let bounds = embedding.getBoundingClientRect();
  if (window.parent.innerHeight - Math.max(0, bounds.top) < 160) {
    embedding.scrollIntoView({ block: "start" });
    bounds = embedding.getBoundingClientRect();
  }
  const top = Math.max(0, -bounds.top) + 16;
  const bottom = Math.min(window.innerHeight, window.parent.innerHeight - bounds.top) - 16;
  dialog.style.top = `${top}px`;
  dialog.style.bottom = "auto";
  dialog.style.marginBlock = "0";
  dialog.style.maxHeight = `${Math.max(80, bottom - top)}px`;
}
