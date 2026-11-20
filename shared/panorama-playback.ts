import type { PanoramaMessages } from "./panorama-types";

const labels: Record<string, [string, string, string]> = {
  de: ["Automatische Drehung", "Drehung pausieren", "Drehung fortsetzen"],
  en: ["Automatic rotation", "Pause rotation", "Resume rotation"],
  fr: ["Rotation automatique", "Mettre en pause", "Reprendre la rotation"],
  es: ["Rotación automática", "Pausar rotación", "Reanudar rotación"],
  ru: ["Автоматическое вращение", "Приостановить вращение", "Продолжить вращение"],
};

export function panoramaPlayback(
  view: HTMLElement,
  navigation: HTMLElement,
  messages?: PanoramaMessages,
): { paused: () => boolean; destroy: () => void } {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const language = document.documentElement.lang.toLowerCase().split("-")[0];
  const text = labels[language] ?? labels.en;
  let manual: boolean | null = null;
  const paused = (): boolean => manual ?? preference.matches;
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.panoramaAction = "motion";
  button.setAttribute("aria-label", messages?.motion ?? text[0]);
  const render = (): void => {
    view.dataset.panoramaPaused = String(paused());
    button.textContent = paused() ? (messages?.resumeMotion ?? text[2]) : (messages?.pauseMotion ?? text[1]);
    button.setAttribute("aria-pressed", String(!paused()));
  };
  const toggle = (): void => {
    manual = !paused();
    render();
  };
  button.addEventListener("click", toggle);
  preference.addEventListener("change", render);
  navigation.append(button);
  render();
  return {
    paused,
    destroy: () => {
      button.removeEventListener("click", toggle);
      preference.removeEventListener("change", render);
      button.remove();
      delete view.dataset.panoramaPaused;
    },
  };
}
