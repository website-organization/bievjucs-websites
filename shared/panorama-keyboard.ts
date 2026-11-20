export function panoramaKeyboard(
  view: HTMLElement,
  navigation: HTMLElement,
  interact: () => void,
  enabled: () => boolean = () => true,
): { held: () => boolean; zoom: () => number; clear: () => void; destroy: () => void } {
  const held = new Map<string, number>();
  const forwarded = new WeakSet<KeyboardEvent>();
  const arrows = new Map([
    ["ArrowLeft", 37],
    ["ArrowUp", 38],
    ["ArrowRight", 39],
    ["ArrowDown", 40],
  ]);
  const forward = (event: KeyboardEvent): void => {
    const keyCode = arrows.get(event.key);
    if (!keyCode || (event.target instanceof Node && view.contains(event.target))) return;
    const copy = new KeyboardEvent(event.type, { key: event.key, code: event.code, keyCode, which: keyCode });
    forwarded.add(copy);
    view.dispatchEvent(copy);
  };
  const direction = (event: KeyboardEvent): number => {
    const legacy: unknown = Reflect.get(event, "keyCode");
    if ([43, 107, 16].includes(Number(legacy)) || ["+", "=", "Shift"].includes(event.key)) return -1;
    if ([17, 18, 109, 45, 91].includes(Number(legacy)) || ["-", "Control", "Alt", "Meta", "Insert"].includes(event.key)) return 1;
    return 0;
  };
  const identity = (event: KeyboardEvent): string => event.code || event.key || String(Reflect.get(event, "keyCode"));
  const handle = (event: KeyboardEvent): void => {
    if (forwarded.has(event)) return;
    const code = identity(event);
    if (event.type === "keyup") {
      if (held.delete(code)) {
        forward(event);
        interact();
      }
      return;
    }
    const amount = direction(event);
    if (!amount && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Enter"].includes(code)) return;
    const target = event.target;
    const container = view.closest(".panorama");
    const scoped = target instanceof Node && (view.contains(target) || navigation.contains(target));
    const eligible =
      target instanceof Element &&
      (scoped || container?.classList.contains("panorama-standalone")) &&
      !target.closest("input,textarea,select,[contenteditable]:not([contenteditable=false])") &&
      !container?.querySelector("dialog[open]");
    if (!eligible || !enabled()) {
      if (container?.querySelector("dialog[open]") || (target instanceof Node && view.contains(target))) event.stopImmediatePropagation();
      return;
    }
    held.set(code, amount);
    if (amount || arrows.has(event.key)) event.preventDefault();
    forward(event);
    interact();
  };
  const clear = (): void => {
    held.clear();
    interact();
  };
  window.addEventListener("keydown", handle, true);
  window.addEventListener("keyup", handle, true);
  window.addEventListener("blur", clear);
  return {
    held: () => held.size > 0,
    zoom: () => [...held.values()].at(-1) ?? 0,
    clear,
    destroy: () => {
      window.removeEventListener("keydown", handle, true);
      window.removeEventListener("keyup", handle, true);
      window.removeEventListener("blur", clear);
    },
  };
}
