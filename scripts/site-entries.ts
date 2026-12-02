import { readdirSync } from "node:fs";
import { resolve } from "node:path";

export function htmlEntries(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (["node_modules", "dist", ".git", ".vite"].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error("Website-Dateien dürfen keine Symlinks sein");
    if (entry.isDirectory()) files.push(...htmlEntries(path));
    if (entry.isFile() && entry.name.endsWith(".html")) files.push(path);
  }
  return files;
}
