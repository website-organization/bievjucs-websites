import { execFileSync } from "node:child_process";

export function releaseSequence(commit: string): number {
  if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error("Eindeutige Commit-SHA erforderlich");
  const git = (...parameters: string[]): string => execFileSync("git", parameters, { encoding: "utf8" }).trim();
  if (git("rev-parse", "--is-shallow-repository") !== "false")
    throw new Error("Vollständige Git-Historie für die Veröffentlichungsfolge erforderlich");
  const sequence = Number(git("rev-list", "--count", commit));
  if (!Number.isSafeInteger(sequence) || sequence < 1 || sequence > 999999999999) throw new Error("Ungültige Veröffentlichungsfolge");
  return sequence;
}
