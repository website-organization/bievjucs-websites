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
  const hours = calculator.querySelector<HTMLInputElement>('[name="hours"]');
  const extra = calculator.querySelector<HTMLInputElement>('[name="extra"]');
  const price = calculator.querySelector<HTMLOutputElement>("output");
  const calculate = () => {
    if (!hours || !extra || !price) return;
    const quantity = Number(hours.value);
    if (!hours.validity.valid || !Number.isFinite(quantity)) {
      price.value = "Bitte eine gültige Menge zwischen 1 und 8 eingeben.";
      return;
    }
    const total = Number(calculator.dataset.base) + Number(calculator.dataset.rate) * quantity + (extra.checked ? 15 : 0);
    price.value = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(total);
  };
  calculator.addEventListener("input", calculate);
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
  });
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
