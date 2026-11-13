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
    const base = Number(calculator.dataset.base);
    const rate = Number(calculator.dataset.rate);
    const total = base + rate * quantity + (extra.checked ? 15 : 0);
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
    status.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
});
