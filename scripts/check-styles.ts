import { readFile } from "node:fs/promises";
import { parse as parseHtml, type DefaultTreeAdapterMap } from "parse5";
import { CssSyntaxError, parse as parseCss } from "postcss";

function checkStylesheet(code: string, path: string, inline = false): void {
  try {
    const root = parseCss(inline ? `assigned-style {${code}}` : code, { from: path });
    if (inline) {
      const only = root.nodes[0];
      if (root.nodes.length !== 1 || only.type !== "rule" || only.selector !== "assigned-style") {
        throw root.error("Inline style must contain declarations only");
      }
      if (only.nodes.some((node) => node.type !== "decl" && node.type !== "comment")) {
        throw only.error("Inline style must contain declarations only");
      }
    }
  } catch (error) {
    if (!(error instanceof CssSyntaxError)) throw error;
    console.error(path);
    console.error(`  ${error.line ?? 0}:${error.column ?? 0} error ${error.reason.replaceAll(/\s+/g, " ")} css-syntax`);
    process.exitCode = 1;
  }
}

function inspectHtml(node: DefaultTreeAdapterMap["node"], path: string): void {
  if ("attrs" in node) {
    const inline = node.attrs.find((entry) => entry.name === "style");
    if (inline) checkStylesheet(inline.value, path, true);
    if (node.tagName === "style") {
      const content = node.childNodes.map((child) => ("value" in child ? child.value : "")).join("");
      checkStylesheet(content, path);
    }
    if ("content" in node) inspectHtml(node.content, path);
  }
  if ("childNodes" in node) for (const child of node.childNodes) inspectHtml(child, path);
}

const paths = process.argv.slice(2);
if (!paths.length) throw new Error("Mindestens eine CSS- oder HTML-Datei erforderlich");
for (const path of paths) {
  const content = await readFile(path, "utf8");
  if (path.endsWith(".css")) checkStylesheet(content, path);
  else if (path.endsWith(".html")) inspectHtml(parseHtml(content), path);
  else throw new Error("Nur CSS- oder HTML-Dateien sind erlaubt");
}
