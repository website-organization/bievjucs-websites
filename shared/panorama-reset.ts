import type { PanoramaMessages, PanoramaViewer } from "./panorama-types";

const labels: Record<string, string> = {
  de: "Startansicht",
  en: "Reset view",
  ru: "Начальный вид",
  es: "Vista inicial",
  fr: "Vue initiale",
};

export function panoramaReset(navigation: HTMLElement, getViewer: () => PanoramaViewer, messages: PanoramaMessages): () => void {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.panoramaAction = "reset";
  button.textContent = messages.resetView ?? labels[document.documentElement.lang.split("-")[0] ?? "en"] ?? labels.en;
  button.addEventListener("click", () => {
    const viewer = getViewer();
    const motion = navigation.querySelector<HTMLButtonElement>('[data-panorama-action="motion"]');
    if (!motion) throw new Error("Rundgang-Startansicht benötigt ihre vorhandene Bewegungspause");
    if (motion.getAttribute("aria-pressed") === "true") motion.click();
    viewer.loadScene(viewer.getScene());
  });
  navigation.append(button);
  return () => button.remove();
}
