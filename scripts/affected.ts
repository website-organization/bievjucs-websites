import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import typescript from "typescript";

const [before, after] = process.argv.slice(2);
if (!before || !after || !/^[a-f0-9]{40}$/.test(before) || !/^[a-f0-9]{40}$/.test(after)) throw new Error("Commit-SHAs erforderlich");
const argumentsList = /^0+$/.test(before) ? ["diff-tree", "--root", "--no-commit-id", "-r", after] : ["diff", before, after];
const changed = new Set(
  execFileSync("git", [...argumentsList, "--name-only", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter(Boolean),
);
const root = process.cwd();
const sites = readdirSync("all_websites").filter((slug) => existsSync(resolve("all_websites", slug, "index.html")));
const common = ["package.json", "tsconfig.json", "scripts/site.ts"];
const options: typescript.CompilerOptions = { moduleResolution: typescript.ModuleResolutionKind.Bundler };

function dependencies(path: string, visited = new Set<string>()): Set<string> {
  const name = relative(root, path);
  if (visited.has(name) || !existsSync(path)) return visited;
  visited.add(name);
  const source = readFileSync(path, "utf8");
  const imports = path.endsWith(".html")
    ? [...source.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map((match) => match[1])
    : typescript.preProcessFile(source).importedFiles.map((entry) => entry.fileName);
  for (const imported of imports) {
    const resolved = typescript.resolveModuleName(imported, path, options, typescript.sys).resolvedModule?.resolvedFileName;
    const target = resolved ?? resolve(dirname(path), imported);
    if (!relative(root, target).startsWith("..") && !target.includes("node_modules")) dependencies(target, visited);
  }
  return visited;
}

const affected = sites.filter((slug) => {
  const direct = [...changed].some((path) => path.startsWith(`all_websites/${slug}/`));
  const transitive = [...dependencies(resolve("all_websites", slug, "index.html"))].some((path) => changed.has(path));
  return direct || transitive || common.some((path) => changed.has(path));
});
process.stdout.write(JSON.stringify(affected) + "\n");
