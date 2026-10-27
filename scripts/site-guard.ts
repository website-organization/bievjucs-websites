import { existsSync } from "node:fs";
import { extname, isAbsolute } from "node:path";
import { parse, type DefaultTreeAdapterMap } from "parse5";
import type { Plugin } from "vite";
import { cssResources, cssValues, scriptResources } from "./site-resources";
import { SiteScope } from "./site-scope";

function htmlResources(code: string, importer: string, scope: SiteScope): void {
  const inspect = (node: DefaultTreeAdapterMap["node"]): void => {
    if ("attrs" in node) {
      const metadata = node.attrs.find((entry) => ["name", "property"].includes(entry.name))?.value ?? "";
      const assetMetadata = /^(?:og:(?:image|audio|video)(?::(?:url|secure_url))?|twitter:image|msapplication-(?:tileimage|.*logo|config))$/i;
      for (const attribute of node.attrs) {
        if (["src", "href", "poster"].includes(attribute.name) || (node.tagName === "object" && attribute.name === "data")) {
          scope.resource(attribute.value, importer);
        }
        if (node.tagName === "meta" && attribute.name === "content" && assetMetadata.test(metadata)) {
          scope.resource(attribute.value, importer);
        }
        if (["srcset", "imagesrcset"].includes(attribute.name)) {
          for (const entry of attribute.value.split(",")) scope.resource(entry.trim().split(/\s+/)[0], importer);
        }
        if (attribute.name === "style") cssValues(attribute.value, importer, scope);
      }
      const text = node.childNodes
        .filter((child) => child.nodeName === "#text" && "value" in child)
        .map((child) => ("value" in child ? child.value : ""))
        .join("");
      if (node.tagName === "style") cssResources(text, importer, scope);
      if (node.tagName === "script") scriptResources(text, importer, scope);
      if ("content" in node) inspect(node.content);
    }
    if ("childNodes" in node) node.childNodes.forEach(inspect);
  };
  inspect(parse(code));
}

export function siteGuard(root: string): Plugin {
  const scope = new SiteScope(root);
  return {
    name: "assigned-website-files",
    enforce: "pre",
    async resolveId(id, importer, options) {
      if (/^data:/i.test(id)) scope.reject(importer ?? root + "/index.html");
      const origin = importer ?? root + "/index.html";
      if (!id.startsWith("\0") && isAbsolute(id.split("?")[0]) && existsSync(id.split("?")[0])) scope.resolved(id, origin);
      else if (id.startsWith(".") || id.startsWith("/") || /^file:/i.test(id)) scope.resource(id, origin);
      const resolved = await this.resolve(id, importer, { ...options, skipSelf: true });
      if (resolved && !resolved.external) scope.resolved(resolved.id, importer ?? root + "/index.html");
      return resolved;
    },
    transform(code, id) {
      const path = id.split("?")[0];
      if (!path.startsWith(scope.root + "/") && !path.startsWith(scope.repository + "/shared/")) return null;
      if (/[?&](?:raw|url)(?:&|$)/.test(id)) return null;
      const extension = extname(id.split("?")[0]);
      if (extension === ".css") cssResources(code, id, scope);
      if ([".ts", ".tsx", ".js", ".jsx"].includes(extension)) scriptResources(code, id, scope);
      return null;
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, context) {
        htmlResources(html, context.filename ?? root + "/index.html", scope);
        return html;
      },
    },
  };
}
