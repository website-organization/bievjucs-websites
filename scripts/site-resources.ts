import { existsSync, readFileSync, statSync } from "node:fs";
import { parse as parseCss } from "postcss";
import valueParser from "postcss-value-parser";
import typescript from "typescript";
import type { SiteScope } from "./site-scope";

function cssText(value: string): string {
  return value
    .replace(/\\(?:\r\n|[\n\r\f])/g, "")
    .replace(/\\([a-f\d]{1,6})\s?|\\(.)/gi, (_match, hexadecimal: string | undefined, character: string | undefined) => {
      if (!hexadecimal) return character ?? "";
      const point = Number.parseInt(hexadecimal, 16);
      return String.fromCodePoint(point > 0 && point <= 0x10ffff ? point : 0xfffd);
    });
}

export function cssValues(value: string, importer: string, scope: SiteScope): void {
  valueParser(value).walk((node) => {
    if (node.type !== "function") return;
    const name = cssText(node.value).toLowerCase();
    if (name === "url") {
      const address = valueParser
        .stringify(node.nodes)
        .trim()
        .replace(/^(["'])(.*)\1$/, "$2");
      scope.resource(cssText(address), importer);
    }
    if (name === "image-set" || name === "-webkit-image-set") {
      for (const entry of node.nodes) if (entry.type === "string") scope.resource(cssText(entry.value), importer);
    }
  });
}

export function cssResources(code: string, importer: string, scope: SiteScope, visited = new Set<string>()): void {
  if (visited.has(importer)) return;
  visited.add(importer);
  if (visited.size > 256) scope.reject(importer);
  const inspectImport = (address: string): void => {
    const path = scope.resource(cssText(address), importer, false);
    if (!path || !existsSync(path)) return;
    scope.file(path, importer);
    if (!statSync(path).isFile() || statSync(path).size > 2 * 1024 * 1024) scope.reject(importer);
    cssResources(readFileSync(path, "utf8"), path, scope, visited);
  };
  const root = parseCss(code, { from: importer });
  root.walkDecls((declaration) => cssValues(declaration.value, importer, scope));
  root.walkDecls(/^(?:composes|compose-with)$/i, (declaration) => {
    const nodes = valueParser(declaration.value).nodes;
    const last = nodes.at(-1);
    if (last?.type === "string") inspectImport(last.value);
  });
  root.walkAtRules("value", (rule) => {
    const nodes = valueParser(rule.params).nodes;
    const last = nodes.at(-1);
    if (last?.type === "string") inspectImport(last.value);
  });
  root.walkAtRules(/^import$/i, (rule) => {
    const first = valueParser(rule.params).nodes.find((node) => node.type !== "comment" && node.type !== "space");
    if (first?.type === "string" || first?.type === "word") {
      inspectImport(first.value);
    }
    if (first?.type === "function") {
      const address = valueParser
        .stringify(first.nodes)
        .trim()
        .replace(/^(["'])(.*)\1$/, "$2");
      inspectImport(address);
    }
  });
}

function stringValue(node: typescript.Expression): string | undefined {
  if (typescript.isStringLiteralLike(node)) return node.text;
  if (typescript.isTemplateExpression(node)) return node.head.text;
  if (typescript.isParenthesizedExpression(node) || typescript.isAsExpression(node)) return stringValue(node.expression);
  if (typescript.isBinaryExpression(node) && node.operatorToken.kind === typescript.SyntaxKind.PlusToken) {
    const left = stringValue(node.left);
    const right = stringValue(node.right);
    if (left !== undefined && right !== undefined) return left + right;
  }
}

export function scriptResources(code: string, importer: string, scope: SiteScope): void {
  const source = typescript.createSourceFile(importer, code, typescript.ScriptTarget.Latest, true);
  const metaMember = (node: typescript.Node, name: string): boolean => {
    return (
      typescript.isPropertyAccessExpression(node) &&
      node.name.text === name &&
      typescript.isMetaProperty(node.expression) &&
      node.expression.keywordToken === typescript.SyntaxKind.ImportKeyword &&
      node.expression.name.text === "meta"
    );
  };
  const inspect = (node: typescript.Node): void => {
    if (
      typescript.isNewExpression(node) &&
      typescript.isIdentifier(node.expression) &&
      node.expression.text === "URL" &&
      node.arguments?.[1] &&
      metaMember(node.arguments[1], "url")
    ) {
      const value = node.arguments[0] ? stringValue(node.arguments[0]) : undefined;
      if (value === undefined) scope.reject(importer);
      scope.resource(value, importer);
    }
    if (typescript.isCallExpression(node) && (metaMember(node.expression, "glob") || metaMember(node.expression, "globEager"))) {
      const argument = node.arguments[0];
      const patterns = argument && typescript.isArrayLiteralExpression(argument) ? argument.elements : argument ? [argument] : [];
      for (const pattern of patterns) {
        const value = stringValue(pattern);
        if (value === undefined) scope.reject(importer);
        scope.resource(value, importer);
      }
    }
    typescript.forEachChild(node, inspect);
  };
  inspect(source);
}
