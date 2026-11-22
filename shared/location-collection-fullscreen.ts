import { collectionButton } from "./location-collection-content";

export function mountCollectionFullscreen(container: HTMLElement, toolbar: HTMLElement, label: string): () => void {
  const dialog = document.createElement("dialog");
  dialog.className = "collection-screen-dialog";
  dialog.setAttribute("aria-label", container.getAttribute("aria-label") ?? label);
  const placeholder = document.createTextNode("");
  let disposed = false;
  const update = (): void => {
    button.setAttribute("aria-pressed", String(dialog.open || document.fullscreenElement === container));
  };
  const restore = (): void => {
    if (dialog.open) dialog.close();
    if (placeholder.parentNode) placeholder.replaceWith(container);
    dialog.remove();
    if (container.isConnected && !disposed) button.focus({ preventScroll: true });
    update();
  };
  const toggle = async (): Promise<void> => {
    if (dialog.open) return restore();
    if (document.fullscreenElement === container) {
      await document.exitFullscreen();
      return;
    }
    try {
      await container.requestFullscreen();
    } catch {
      if (disposed || dialog.open || !container.isConnected) return;
      container.before(placeholder, dialog);
      dialog.append(container);
      dialog.showModal();
      button.focus({ preventScroll: true });
      update();
    }
  };
  const button = collectionButton(label, () => void toggle(), toolbar, "fullscreen");
  const cancel = (event: Event): void => {
    event.preventDefault();
    restore();
  };
  dialog.addEventListener("cancel", cancel);
  document.addEventListener("fullscreenchange", update);
  update();
  return () => {
    disposed = true;
    dialog.removeEventListener("cancel", cancel);
    document.removeEventListener("fullscreenchange", update);
    if (dialog.open) restore();
    if (document.fullscreenElement === container) void document.exitFullscreen();
  };
}
