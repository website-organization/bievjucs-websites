const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const filterServices = () => {
  const selected = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((service) => {
    service.hidden = selected !== "all" && service.dataset.service !== selected;
  });
};
filter?.addEventListener("change", filterServices);
filterServices();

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
    const price = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity;
    output.value = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(price + (extra.checked ? 15 : 0));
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
