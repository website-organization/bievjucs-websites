const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const applyFilter = () => {
  const value = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((card) => {
    card.hidden = value !== "all" && card.dataset.service !== value;
  });
};
filter?.addEventListener("change", applyFilter);
applyFilter();

const calculator = document.querySelector<HTMLFormElement>("#calculator");
if (calculator) {
  const calculate = () => {
    const hours = calculator.querySelector<HTMLInputElement>('[name="hours"]');
    const extra = calculator.querySelector<HTMLInputElement>('[name="extra"]');
    const output = calculator.querySelector<HTMLOutputElement>("output");
    if (!hours || !extra || !output) return;
    const quantity = Number(hours.value);
    if (!hours.validity.valid || !Number.isFinite(quantity)) {
      output.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const total = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity + (extra.checked ? 15 : 0);
    output.value = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(total);
  };
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
  });
  calculator.addEventListener("input", calculate);
  calculate();
}

const contact = document.querySelector<HTMLFormElement>("#contact");
contact?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = document.querySelector<HTMLElement>("#contact-status");
  const name = contact.querySelector<HTMLInputElement>('[name="name"]')?.value.trim();
  if (status) {
    status.textContent = `${name ?? "Danke"}, Ihre Testanfrage wurde lokal angezeigt. Es wird keine Nachricht versendet.`;
  }
});

const main = document.querySelector<HTMLElement>("main");
if (main) {
  const note = main.querySelector<HTMLElement>(".test-note");
  const content: HTMLElement[] = [];
  Array.from(main.children).forEach((child) => {
    if (!(child instanceof HTMLElement) || child === note) return;
    if (child.matches(".contact-layout")) {
      content.push(...(Array.from(child.children) as HTMLElement[]));
    } else if (child.matches(".legal")) {
      let group = document.createElement("section");
      Array.from(child.children).forEach((item) => {
        if (item.tagName === "H2" && group.children.length) {
          content.push(group);
          group = document.createElement("section");
        }
        group.append(item);
      });
      if (group.children.length) content.push(group);
    } else {
      content.push(child);
    }
  });
  const stage = document.createElement("div");
  stage.className = "screen-stage";
  const panels = content.map((item) => {
    const panel = document.createElement("section");
    panel.className = "screen-panel";
    panel.tabIndex = -1;
    panel.append(item);
    stage.append(panel);
    return panel;
  });
  main.replaceChildren(stage);
  if (note) main.append(note);
  const navigation = document.createElement("nav");
  navigation.className = "screen-navigation";
  navigation.setAttribute("aria-label", "Inhaltsbereiche");
  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "← Zurück";
  const position = document.createElement("output");
  position.setAttribute("aria-live", "polite");
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Weiter →";
  navigation.append(previous, position, next);
  main.after(navigation);
  document.body.classList.add("screen-mode");
  let current = 0;
  const fit = () => {
    const panel = panels[current];
    if (!panel) return;
    panel.style.transform = "none";
    const scale = Math.min(1, stage.clientHeight / Math.max(1, panel.scrollHeight));
    panel.style.transform = `scale(${scale})`;
  };
  const show = (index: number, focus = false) => {
    current = Math.max(0, Math.min(index, panels.length - 1));
    panels.forEach((panel, item) => {
      panel.hidden = item !== current;
    });
    previous.disabled = current === 0;
    next.disabled = current === panels.length - 1;
    position.value = `${current + 1} / ${panels.length}`;
    fit();
    if (focus) panels[current]?.focus({ preventScroll: true });
  };
  previous.addEventListener("click", () => show(current - 1, true));
  next.addEventListener("click", () => show(current + 1, true));
  const revealFragment = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const index = panels.findIndex((panel) => target && panel.contains(target));
    if (index >= 0) show(index);
  };
  new ResizeObserver(fit).observe(stage);
  panels.forEach((panel) => new ResizeObserver(fit).observe(panel));
  window.addEventListener("hashchange", revealFragment);
  show(0);
  revealFragment();
}
