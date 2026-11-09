const filter = document.querySelector<HTMLSelectElement>("#service-filter");
const filterServices = (): void => {
  const value = filter?.value ?? "all";
  document.querySelectorAll<HTMLElement>("[data-service]").forEach((service) => {
    service.hidden = value !== "all" && service.dataset.service !== value;
  });
};
filter?.addEventListener("change", filterServices);
filterServices();

const calculator = document.querySelector<HTMLFormElement>("#calculator");
if (calculator) {
  const calculate = (): void => {
    const hours = calculator.querySelector<HTMLInputElement>("[name='hours']");
    const extra = calculator.querySelector<HTMLInputElement>("[name='extra']");
    const output = calculator.querySelector<HTMLOutputElement>("output");
    if (!hours || !extra || !output) return;
    const quantity = Number(hours.value);
    const invalid = !hours.validity.valid || !Number.isFinite(quantity);
    output.classList.toggle("invalid", invalid);
    if (invalid) {
      output.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const amount = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity;
    output.value = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(amount + (extra.checked ? 15 : 0));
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
  const name = contact.querySelector<HTMLInputElement>("[name='name']")?.value.trim();
  if (status) {
    status.textContent = `${name ?? "Danke"}, Ihre Testanfrage wurde lokal angezeigt. Es wird keine Nachricht versendet.`;
  }
});
