import "pannellum";
import "pannellum/build/pannellum.css";
import "./panorama.css";
import { panoramaScene } from "./panorama-scenes";
import { bindPanorama, changePanoramaZoom } from "./panorama-runtime";
import { panoramaInformation } from "./panorama-information";
import { panoramaInformationImages } from "./panorama-information-images";
import { fitPanoramaFrame } from "./panorama-frame";
import { fitStandalonePanorama } from "./panorama-standalone";
import { panoramaLoading } from "./panorama-loading";
import { preparedPanoramaInformation } from "./panorama-content";
import { panoramaProvenance } from "./panorama-provenance";
import { preparePanoramaRenderer } from "./panorama-renderer";
import { panoramaReset } from "./panorama-reset";
import { panoramaPlayback } from "./panorama-playback";
import { panoramaFullscreen } from "./panorama-fullscreen";
import type { PanoramaInformation, PanoramaMessages, PanoramaTour, PanoramaViewer } from "./panorama-types";

export function mountPanorama(
  container: HTMLElement,
  tour: PanoramaTour,
  messages: PanoramaMessages,
  information?: PanoramaInformation,
): PanoramaViewer {
  const identifiers = new Set(tour.scenes.map((scene) => scene.url));
  if (!identifiers.has(tour.initial) || identifiers.size !== tour.scenes.length) throw new Error("Panorama-Szenen sind nicht eindeutig");
  for (const scene of tour.scenes) {
    if (scene.faces.length !== 6 || scene.faces.some((face) => new URL(face, location.href).origin !== location.origin))
      throw new Error("Panorama benötigt sechs lokale Originalbilder");
    if (scene.hotspots.some((hotspot) => hotspot.scene !== null && !identifiers.has(hotspot.scene)))
      throw new Error("Panorama-Übergang besitzt kein Originalziel");
  }
  preparePanoramaRenderer();
  const api = window.pannellum;
  const view = document.createElement("div");
  view.className = "panorama-view";
  view.setAttribute("aria-label", messages.label);
  view.setAttribute("role", "region");
  const navigation = document.createElement("nav");
  navigation.className = "panorama-navigation";
  navigation.setAttribute("aria-label", messages.navigation);
  const status = document.createElement("p");
  status.className = "panorama-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = messages.loading;
  container.classList.add("panorama");
  const disposeStandalone = fitStandalonePanorama(container);
  const initialContent = [...container.childNodes];
  container.replaceChildren(view, navigation, status);
  const button = (label: string, action: () => void): HTMLButtonElement => {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", action);
    navigation.append(element);
    return element;
  };
  for (const entry of tour.navigation) {
    if (entry.scene !== null) {
      const scene = entry.scene;
      if (!identifiers.has(scene)) throw new Error("Panorama-Raumwahl besitzt kein Originalziel");
      button(entry.label, () => viewer.loadScene(scene)).dataset.panoramaScene = scene;
    } else if (entry.url) {
      const url = new URL(entry.url, location.href);
      if (!["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) throw new Error("Panorama-Verweis ist ungültig");
      const link = document.createElement("a");
      link.href = url.href;
      link.textContent = entry.label;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      navigation.append(link);
    }
  }
  button(messages.zoomIn, () => changePanoramaZoom(viewer, view, tour, -10)).dataset.panoramaAction = "zoom-in";
  button(messages.zoomOut, () => changePanoramaZoom(viewer, view, tour, 10)).dataset.panoramaAction = "zoom-out";
  button(messages.fullscreen, () => viewer.toggleFullscreen()).dataset.panoramaAction = "fullscreen";
  const preparedInformation = preparedPanoramaInformation(tour, information);
  const disposeInformation = preparedInformation ? panoramaInformation(container, navigation, preparedInformation, messages) : undefined;
  const disposeProvenance = panoramaProvenance(container, view, navigation, tour, messages);
  const disposeInformationImages = panoramaInformationImages(container, tour);
  const playback = panoramaPlayback(view, navigation, messages);
  const disposeReset = panoramaReset(navigation, () => viewer, messages);
  const disposeFrame = fitPanoramaFrame(container);
  const loadStarted = performance.now();
  const viewer = api.viewer(view, {
    default: {
      firstScene: tour.initial,
      autoLoad: true,
      showControls: false,
      escapeHTML: true,
      strings: { loadingLabel: messages.loading, loadButtonLabel: messages.loading },
    },
    scenes: Object.fromEntries(tour.scenes.map((scene) => [scene.url, panoramaScene(scene, view.clientWidth, view.clientHeight)])),
  });
  const disposeLoading = panoramaLoading(view, viewer, tour, messages, loadStarted);
  const disposeFullscreen = panoramaFullscreen(container, viewer);
  bindPanorama(container, view, navigation, status, viewer, tour, messages, playback);
  const destroy = viewer.destroy.bind(viewer);
  viewer.destroy = () => {
    disposeFullscreen();
    disposeStandalone();
    disposeFrame();
    disposeInformation?.();
    disposeLoading();
    disposeProvenance();
    disposeInformationImages();
    disposeReset();
    destroy();
    view.remove();
    navigation.remove();
    status.remove();
    container.append(...initialContent);
  };
  return viewer;
}
