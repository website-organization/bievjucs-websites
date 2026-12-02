import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import typescript from "typescript";
import { htmlEntries } from "./site-entries";
import { changedRuntimePackages } from "./package-changes";
import { runtimePackageAffected } from "./runtime-package-usage";

const [before, after] = process.argv.slice(2);
if (!before || !after || !/^[a-f0-9]{40}$/.test(before) || !/^[a-f0-9]{40}$/.test(after)) throw new Error("Commit-SHAs erforderlich");
const argumentsList = /^0+$/.test(before) ? ["ls-tree", "-r", "--name-only", "-z", after] : ["diff", before, after, "--name-only", "-z"];
const changed = new Set(execFileSync("git", argumentsList, { encoding: "utf8" }).split("\0").filter(Boolean));
const root = process.cwd();
const sites = existsSync("all_websites") ? readdirSync("all_websites").filter((slug) => existsSync(resolve("all_websites", slug, "index.html"))) : [];
const options: typescript.CompilerOptions = { moduleResolution: typescript.ModuleResolutionKind.Bundler };

function dependencies(path: string, siteRoot: string, visited = new Set<string>(), packages = new Set<string>()): Set<string> {
  const name = relative(root, path);
  if (visited.has(name) || !existsSync(path) || !statSync(path).isFile()) return visited;
  visited.add(name);
  if (!/\.(?:html|css|ts|tsx)$/.test(path)) return visited;
  const source = readFileSync(path, "utf8");
  const modules = path.endsWith(".html")
    ? []
    : path.endsWith(".css")
      ? [...source.matchAll(/@import\s+(?:url\(\s*)?["']?([^\s"')]+)/g)].map((match) => match[1])
      : typescript.preProcessFile(source).importedFiles.map((entry) => entry.fileName);
  const imports = path.endsWith(".html")
    ? [...source.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1])
    : path.endsWith(".css")
      ? [...source.matchAll(/(?:@import\s+["']|url\(\s*["']?)([^\s"')]+)["']?\)?/g)].map((match) => match[1])
      : [...modules, ...[...source.matchAll(/new\s+URL\(\s*["']([^"']+)["']/g)].map((match) => match[1])];
  for (const imported of imports) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(imported)) continue;
    const clean = imported.split(/[?#]/)[0];
    if (!clean) continue;
    if (modules.includes(imported) && !clean.startsWith(".") && !clean.startsWith("/") && !existsSync(resolve(dirname(path), clean)))
      packages.add(
        clean
          .split("/")
          .slice(0, clean.startsWith("@") ? 2 : 1)
          .join("/"),
      );
    const local = clean.startsWith("/") ? resolve(siteRoot, clean.slice(1)) : resolve(dirname(path), clean);
    const direct = clean.startsWith("/") || clean.startsWith(".") || !modules.includes(imported);
    const resolved =
      direct && existsSync(local) ? undefined : typescript.resolveModuleName(clean, path, options, typescript.sys).resolvedModule?.resolvedFileName;
    const target = resolved ?? local;
    if (!relative(root, target).startsWith("..") && !target.includes("node_modules")) dependencies(target, siteRoot, visited, packages);
  }
  return visited;
}

const packages = changed.has("package.json") ? changedRuntimePackages(before, after) : [];
const common = ["tsconfig.json", ...dependencies(resolve("scripts/site.ts"), root)];
const affected = sites.filter((slug) => {
  const direct = [...changed].some((path) => path.startsWith(`all_websites/${slug}/`));
  const siteRoot = resolve("all_websites", slug);
  if (existsSync(resolve(siteRoot, "package.json"))) {
    const tools = ["scripts/site.ts", "scripts/independent-site.ts", "scripts/site-release.ts", "scripts/release-version.ts"];
    return direct || tools.some((path) => changed.has(path));
  }
  const imported = new Set<string>();
  const visited = new Set<string>();
  const transitive = htmlEntries(siteRoot).some((entry) => [...dependencies(entry, siteRoot, visited, imported)].some((path) => changed.has(path)));
  return direct || transitive || packages === null || runtimePackageAffected(imported, packages, root) || common.some((path) => changed.has(path));
});
process.stdout.write(JSON.stringify(affected) + "\n");
