import { execFileSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { writeRelease } from "./site-release";

export function independentSite(root: string, slug: string, command: string | undefined, base: string, port: number): void {
  if (!existsSync(resolve(root, "package-lock.json")) || !existsSync(resolve(root, "vite.config.ts")))
    throw new Error("Eigenständige Website benötigt ihre eigene Paketbindung und Vite-Konfiguration");
  if (!existsSync(resolve(root, "node_modules/.package-lock.json"))) execFileSync("just", ["setup"], { cwd: root, stdio: "inherit" });
  if (command === "preview") {
    execFileSync("just", ["dev", String(port)], { cwd: root, stdio: "inherit" });
    return;
  }
  if (command !== "build") throw new Error("Eigenständige Websites werden direkt aus ihrem dauerhaften Arbeitsordner angezeigt");
  execFileSync("just", ["build"], { cwd: root, env: { ...process.env, WEBSITE_RELEASE_BASE: base }, stdio: "inherit" });
  const source = resolve(root, "dist");
  if (!existsSync(resolve(source, "index.html"))) throw new Error("Eigenständiger Website-Build besitzt keine Startseite");
  const destination = resolve("dist", slug);
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(resolve("dist"), { recursive: true });
  cpSync(source, destination, {
    recursive: true,
    filter: (path) => {
      if (lstatSync(path).isSymbolicLink()) throw new Error("Website-Build darf keine verknüpften Artefakte enthalten");
      return true;
    },
  });
  writeRelease(slug, process.env.SITE_RELEASE_COMMIT, process.env.SITE_RELEASE_SEQUENCE);
}
