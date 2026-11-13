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
    output.value =
      new Intl.NumberFormat("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(total) + " EUR";
  };
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    if (calculator.reportValidity()) calculate();
  });
  calculator.addEventListener("input", calculate);
  calculate();
}

const contact = document.querySelector<HTMLFormElement>("#contact");
contact?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contact.reportValidity()) return;
  const status = document.querySelector<HTMLElement>("#contact-status");
  const name = contact.querySelector<HTMLInputElement>('[name="name"]')?.value.trim();
  if (status) {
    status.textContent = `${name || "Danke"}, Ihre Testanfrage wurde lokal angezeigt. Es wird keine Nachricht versendet.`;
  }
});

const main = document.querySelector<HTMLElement>("main");
if (main) {
  const blocks: HTMLElement[] = [];
  Array.from(main.children).forEach((element) => {
    if (!(element instanceof HTMLElement)) return;
    if (element.matches(".contact-layout")) {
      blocks.push(...(Array.from(element.children) as HTMLElement[]));
    } else if (element.matches(".legal")) {
      let group = document.createElement("article");
      group.className = "legal";
      Array.from(element.children).forEach((child) => {
        if (child.matches("h2") && group.children.length) {
          blocks.push(group);
          group = document.createElement("article");
          group.className = "legal";
        }
        group.append(child);
      });
      if (group.children.length) blocks.push(group);
    } else {
      blocks.push(element);
    }
  });
  const stage = document.createElement("div");
  stage.className = "stage";
  const controls = document.createElement("nav");
  controls.className = "screen-controls";
  controls.setAttribute("aria-label", "Inhaltsansichten");
  main.replaceChildren(stage, controls);
  const panels = blocks.map((block, index) => {
    const panel = document.createElement("div");
    panel.className = "screen";
    panel.id = `ansicht-${index + 1}`;
    panel.append(block);
    stage.append(panel);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(index + 1);
    const heading = block.querySelector("h1, h2, caption")?.textContent?.trim();
    button.setAttribute("aria-label", heading || `Ansicht ${index + 1}`);
    button.setAttribute("aria-controls", panel.id);
    button.addEventListener("click", () => show(index));
    controls.append(button);
    return panel;
  });
  let active = 0;
  const fit = () => {
    const panel = panels[active];
    if (!panel) return;
    panel.style.transform = "";
    panel.style.width = "100%";
    const scale = Math.min(1, stage.clientHeight / Math.max(panel.scrollHeight, 1));
    panel.style.transform = `scale(${scale})`;
  };
  const show = (index: number) => {
    active = index;
    panels.forEach((panel, position) => {
      panel.hidden = position !== index;
      const button = controls.children[position];
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    requestAnimationFrame(fit);
  };
  const revealHash = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const index = panels.findIndex((panel) => target && panel.contains(target));
    if (index >= 0) show(index);
  };
  window.addEventListener("hashchange", revealHash);
  new ResizeObserver(fit).observe(stage);
  main.addEventListener("change", fit);
  main.addEventListener("input", fit);
  main.addEventListener("click", () => requestAnimationFrame(fit));
  main.addEventListener("submit", () => requestAnimationFrame(fit));
  main.addEventListener("toggle", fit, true);
  show(0);
  revealHash();
}
