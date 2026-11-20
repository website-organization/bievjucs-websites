export function panoramaContentLinks(content: HTMLElement, links: { text: string; url: string }[]): void {
  for (const original of links) {
    const url = new URL(original.url, location.href);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password)
      throw new Error("Panorama-Herkunftsverweis benötigt sein gültiges öffentliches Originalziel");
    let link = [...content.querySelectorAll("a")].find((candidate) => candidate.href === url.href && candidate.textContent === original.text);
    if (!link) {
      link = document.createElement("a");
      const paragraph = [...content.querySelectorAll("p")].find(
        (candidate) => candidate.childNodes.length === 1 && candidate.firstChild instanceof Text && candidate.textContent?.includes(original.text),
      );
      if (paragraph) {
        const text = paragraph.textContent ?? "";
        const offset = text.indexOf(original.text);
        paragraph.replaceChildren(
          document.createTextNode(text.slice(0, offset)),
          link,
          document.createTextNode(text.slice(offset + original.text.length)),
        );
      } else {
        const paragraph = document.createElement("p");
        paragraph.append(link);
        content.append(paragraph);
      }
    }
    link.textContent = original.text;
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}
