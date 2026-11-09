import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { releaseSequence } from "./release-version";

export function writeRelease(slug: string, commit: string | undefined, sequence: string | undefined): void {
  if (!commit) return;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !/^[a-f0-9]{40}$/.test(commit) || !/^\d{1,12}$/.test(sequence ?? "")) {
    throw new Error("Gültige Website-Veröffentlichung erforderlich");
  }
  const sourceTree = execFileSync("git", ["rev-parse", `${commit}:all_websites/${slug}`], { encoding: "utf8" }).trim();
  if (!/^[a-f0-9]{40}$/.test(sourceTree)) throw new Error("Website-Quellversion fehlt");
  const current = execFileSync("git", ["rev-parse", `HEAD:all_websites/${slug}`], { encoding: "utf8" }).trim();
  const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const modified = execFileSync("git", ["status", "--porcelain", "--untracked-files=all", "--", `all_websites/${slug}`], {
    encoding: "utf8",
  });
  if (head !== commit || current !== sourceTree || modified)
    throw new Error("Veröffentlichungsquelle stimmt nicht mit dem angegebenen Commit überein");
  if (Number(sequence) !== releaseSequence(commit)) throw new Error("Veröffentlichungsfolge stimmt nicht mit der Commit-Historie überein");
  const record = { version: 1, slug, commit, sequence: Number(sequence), source_tree: sourceTree };
  writeFileSync(resolve("dist", slug, ".website-release.json"), JSON.stringify(record) + "\n");
}
