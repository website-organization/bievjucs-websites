import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export function runtimePackageAffected(imported: Set<string>, changed: string[], root: string): boolean {
  if (!changed.length) return false;
  const visited = new Set<string>();
  const selected = new Set(changed);
  const visit = (name: string, location: string): boolean => {
    if (selected.has(name)) return true;
    try {
      let directory = dirname(createRequire(location).resolve(name));
      while (!existsSync(join(directory, "package.json"))) {
        const parent = dirname(directory);
        if (parent === directory) return true;
        directory = parent;
      }
      const manifest = join(directory, "package.json");
      if (visited.has(manifest)) return false;
      if (visited.size >= 256) return true;
      visited.add(manifest);
      const value: unknown = JSON.parse(readFileSync(manifest, "utf8"));
      if (typeof value !== "object" || value === null || Array.isArray(value)) return true;
      const fields = value as Record<string, unknown>;
      if (typeof fields.name !== "string" || selected.has(fields.name)) return true;
      const dependencies = new Set<string>();
      for (const kind of ["dependencies", "optionalDependencies", "peerDependencies"]) {
        const entries = fields[kind] ?? {};
        if (typeof entries !== "object" || entries === null || Array.isArray(entries)) return true;
        for (const dependency of Object.keys(entries)) dependencies.add(dependency);
      }
      return [...dependencies].some((dependency) => visit(dependency, manifest));
    } catch {
      return true;
    }
  };
  return [...imported].some((name) => visit(name, join(root, "package.json")));
}
