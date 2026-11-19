import type { LocationContent } from "./location-collection-types";

export function resolveCollectionImages(content: LocationContent[], images: Record<string, string>): LocationContent[] {
  return content.map((node) => {
    if (node.kind === "image") {
      const url = images[node.url];
      if (!url) throw new Error("Vorbereitetes Originalbild des Standorts fehlt");
      return { ...node, url };
    }
    if (node.kind === "element") return { ...node, children: resolveCollectionImages(node.children, images) };
    return node;
  });
}
