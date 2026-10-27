import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { build, createServer } from "vite";

const [command, slug] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Ungültiger Website-Slug");
const root = resolve("all_websites", slug);
if (!existsSync(resolve(root, "index.html"))) throw new Error("Website fehlt");
const port = Number(process.env.SITE_PREVIEW_PORT ?? "4173");
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Ungültiger Vorschau-Port");
const configuration = { root, configFile: false as const, server: { host: "127.0.0.1", port, strictPort: true } };
const releaseCommit = process.env.SITE_RELEASE_COMMIT;
const releaseSequence = process.env.SITE_RELEASE_SEQUENCE;
if (Boolean(releaseCommit) !== Boolean(releaseSequence)) throw new Error("Commit und Veröffentlichungsfolge gemeinsam angeben");
if (releaseCommit && (!/^[a-f0-9]{40}$/.test(releaseCommit) || !/^\d{1,12}$/.test(releaseSequence ?? ""))) {
  throw new Error("Ungültige Release-Version");
}
const base = releaseCommit ? `/_releases/${releaseSequence?.padStart(12, "0")}-${releaseCommit}/` : "/";
if (command === "build") {
  await build({ ...configuration, base, build: { outDir: resolve("dist", slug), emptyOutDir: true } });
} else if (command === "preview") {
  const server = await createServer(configuration);
  await server.listen();
  server.printUrls();
} else {
  throw new Error("Unbekannter Befehl");
}
