import { execFileSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";

export function changedRuntimePackages(before: string, after: string): string[] | null {
  if (/^0+$/.test(before)) return null;
  try {
    const manifests = [before, after].map((commit) => {
      const value: unknown = JSON.parse(execFileSync("git", ["show", `${commit}:package.json`], { encoding: "utf8" }));
      if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("Paketmanifest erforderlich");
      return value as Record<string, unknown>;
    });
    const dependencies = manifests.map((manifest) => {
      const value = manifest.dependencies ?? {};
      if (typeof value !== "object" || value === null || Array.isArray(value) || Object.values(value).some((entry) => typeof entry !== "string"))
        throw new Error("Laufzeit-Paketversionen erforderlich");
      return value as Record<string, string>;
    });
    const [original, modified] = manifests.map((manifest) => ({ ...manifest, dependencies: {} }));
    if (!isDeepStrictEqual(original, modified)) return null;
    const [previous, current] = dependencies;
    return [...new Set([...Object.keys(previous), ...Object.keys(current)])].filter((name) => previous[name] !== current[name]);
  } catch {
    return null;
  }
}
