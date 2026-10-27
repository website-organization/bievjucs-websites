export function addContactLink(container: HTMLElement, email: string): void {
  const link = document.createElement("a");
  link.href = `mailto:${email}`;
  link.textContent = "Termin anfragen";
  container.append(link);
}
