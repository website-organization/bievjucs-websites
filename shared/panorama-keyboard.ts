export function panoramaKeyboard(
  view: HTMLElement,
  navigation: HTMLElement,
  interact: () => void,
): { held: () => boolean; zoom: () => number; clear: () => void; destroy: () => void } {
  const held = new Map<string, number>();
  const direction = (event: KeyboardEvent): number => {
    const legacy: unknown = Reflect.get(event, "keyCode");
    if ([43, 107, 16].includes(Number(legacy)) || ["+", "=", "Shift"].includes(event.key)) return -1;
    if ([17, 18, 109, 45, 91].includes(Number(legacy)) || ["-", "Control", "Alt", "Meta", "Insert"].includes(event.key)) return 1;
    return 0;
  };
  const identity = (event: KeyboardEvent): string => event.code || event.key || String(Reflect.get(event, "keyCode"));
  const handle = (event: KeyboardEvent): void => {
    const code = identity(event);
    if (event.type === "keyup") {
      if (held.delete(code)) interact();
      return;
    }
    const amount = direction(event);
    if (!amount && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Enter"].includes(code)) return;
    const target = event.target;
    const eligible = target instanceof Element && view.contains(target) && !target.closest("input,textarea,select,[contenteditable=true]");
    held.set(code, eligible ? amount : 0);
    if (eligible && amount) event.preventDefault();
    interact();
  };
  const clear = (): void => {
    held.clear();
    interact();
  };
  for (const target of [view, navigation]) target.addEventListener("keydown", handle);
  window.addEventListener("keyup", handle);
  window.addEventListener("blur", clear);
  return {
    held: () => held.size > 0,
    zoom: () => [...held.values()].at(-1) ?? 0,
    clear,
    destroy: () => {
      for (const target of [view, navigation]) target.removeEventListener("keydown", handle);
      window.removeEventListener("keyup", handle);
      window.removeEventListener("blur", clear);
    },
  };
}
