const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const applyFilter = (): void => {
  const selected = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((item) => {
    item.hidden = selected !== "all" && item.dataset.service !== selected;
  });
};
filter?.addEventListener("change", applyFilter);
applyFilter();

const calculator = document.querySelector<HTMLFormElement>("#calculator");
if (calculator) {
  const calculate = (): void => {
    const hours = calculator.querySelector<HTMLInputElement>('[name="hours"]');
    const extra = calculator.querySelector<HTMLInputElement>('[name="extra"]');
    const result = calculator.querySelector<HTMLOutputElement>("output");
    if (!hours || !extra || !result) return;
    const quantity = Number(hours.value);
    if (!hours.validity.valid || !Number.isFinite(quantity)) {
      result.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const total = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity;
    result.value = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(total + (extra.checked ? 15 : 0));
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
