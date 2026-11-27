import { lstatSync, readFileSync } from "node:fs";
import { extname, relative, sep } from "node:path";
import { parse, type DefaultTreeAdapterMap } from "parse5";
import type { Plugin } from "vite";
import { htmlEntries } from "./site-entries";
import { SiteScope } from "./site-scope";

const extensions = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".woff2",
  ".mp4",
  ".svgz",
  ".avif",
  ".webm",
  ".ogg",
  ".wav",
  ".mp3",
  ".pdf",
  ".zip",
  ".doc",
  ".xls",
  ".ppt",
  ".docx",
  ".xlsx",
  ".pptx",
  ".odt",
  ".ods",
  ".odp",
  ".rtf",
  ".csv",
  ".bin",
]);

export function linkedBinaryAssets(root: string): Plugin {
  const scope = new SiteScope(root);
  return {
    name: "linked-assigned-binary-assets",
    buildStart() {
      const included = new Set<string>();
      let total = 0;
      for (const importer of htmlEntries(root)) {
        const inspect = (node: DefaultTreeAdapterMap["node"]): void => {
          if ("attrs" in node) {
            const attribute = node.tagName === "a" ? "href" : node.tagName === "object" ? "data" : undefined;
            const address = attribute ? node.attrs.find((entry) => entry.name === attribute)?.value : undefined;
            if (address) {
              const path = scope.resource(address, importer, false);
              if (path && extensions.has(extname(path).toLowerCase())) {
                const fileName = relative(scope.root, path).split(sep).join("/");
                if (!fileName || fileName.startsWith("../") || fileName.startsWith("/")) scope.reject(importer);
                if (!included.has(fileName)) {
                  const metadata = lstatSync(path);
                  if (!metadata.isFile() || metadata.size < 1 || metadata.size > 20 * 1024 * 1024) scope.reject(importer);
                  total += metadata.size;
                  if (total > 256 * 1024 * 1024 || included.size >= 4096) scope.reject(importer);
                  this.emitFile({ type: "asset", fileName, source: readFileSync(path) });
                  included.add(fileName);
                }
              }
            }
            if ("content" in node) inspect(node.content);
          }
          if ("childNodes" in node) node.childNodes.forEach(inspect);
        };
        inspect(parse(readFileSync(importer, "utf8")));
      }
    },
  };
}
