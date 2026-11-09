const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const updateServices = () => {
  const value = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((service) => {
    service.hidden = value !== "all" && service.dataset.service !== value;
  });
};
filter?.addEventListener("change", updateServices);
updateServices();

const calculator = document.querySelector<HTMLFormElement>("#calculator");
if (calculator) {
  const hours = calculator.querySelector<HTMLInputElement>("[name='hours']");
  const extra = calculator.querySelector<HTMLInputElement>("[name='extra']");
  const output = calculator.querySelector<HTMLOutputElement>("output");
  const updatePrice = () => {
    if (!hours || !extra || !output) return;
    const quantity = Number(hours.value);
    if (!hours.validity.valid || !Number.isFinite(quantity)) {
      output.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const total = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity + (extra.checked ? 15 : 0);
    output.value = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(total);
  };
  calculator.addEventListener("input", updatePrice);
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePrice();
  });
  updatePrice();
}

const contact = document.querySelector<HTMLFormElement>("#contact");
contact?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = document.querySelector<HTMLElement>("#contact-status");
  const name = contact.querySelector<HTMLInputElement>("[name='name']")?.value.trim() ?? "Danke";
  if (status) {
    status.textContent = `${name}, Ihre Testanfrage wurde lokal angezeigt. Es wird keine Nachricht versendet.`;
  }
});
