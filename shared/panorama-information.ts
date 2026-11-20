import type { PanoramaInformation, PanoramaMessages } from "./panorama-types";
import { fitPanoramaDialog } from "./panorama-dialog";

export function panoramaInformation(
  container: HTMLElement,
  navigation: HTMLElement,
  information: PanoramaInformation,
  messages: PanoramaMessages,
  action = "information",
): () => void {
  const dialog = document.createElement("dialog");
  dialog.className = "panorama-information";
  dialog.dataset.panoramaPanel = action;
  dialog.setAttribute("aria-label", information.label);
  const heading = document.createElement("h2");
  heading.textContent = information.label;
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = messages.close;
  close.addEventListener("click", () => dialog.close());
  dialog.append(heading, information.content, close);
  const open = document.createElement("button");
  open.type = "button";
  open.textContent = information.label;
  open.dataset.panoramaAction = action;
  open.addEventListener("click", () => {
    container.dispatchEvent(new Event("panorama-input-reset"));
    fitPanoramaDialog(dialog);
    dialog.showModal();
  });
  const resize = (): void => {
    if (dialog.open) fitPanoramaDialog(dialog);
  };
  window.addEventListener("resize", resize);
  const parent = window.frameElement ? window.parent : undefined;
  parent?.addEventListener("resize", resize);
  parent?.addEventListener("scroll", resize);
  dialog.addEventListener("close", () => container.dispatchEvent(new Event("panorama-input-reset")));
  container.append(dialog);
  navigation.append(open);
  return () => {
    window.removeEventListener("resize", resize);
    parent?.removeEventListener("resize", resize);
    parent?.removeEventListener("scroll", resize);
    if (dialog.open) dialog.close();
    dialog.remove();
    open.remove();
  };
}
