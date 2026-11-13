const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const applyFilter = (): void => {
  const value = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((item) => {
    item.hidden = value !== "all" && item.dataset.service !== value;
  });
};
filter?.addEventListener("change", applyFilter);
applyFilter();

const calculator = document.querySelector<HTMLFormElement>("#calculator");
if (calculator) {
  const calculate = (): void => {
    const hours = calculator.querySelector<HTMLInputElement>('[name="hours"]');
    const extra = calculator.querySelector<HTMLInputElement>('[name="extra"]');
    const output = calculator.querySelector<HTMLOutputElement>("output");
    if (!hours || !extra || !output) return;
    const units = Number(hours.value);
    if (!hours.validity.valid || !Number.isFinite(units)) {
      output.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const base = Number(calculator.dataset.base);
    const rate = Number(calculator.dataset.rate);
    const price = base + rate * units + (extra.checked ? 15 : 0);
    output.value = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(price);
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
