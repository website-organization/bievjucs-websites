import { existsSync, lstatSync } from "node:fs";
import { resolve } from "node:path";
import { build, createLogger, createServer } from "vite";
import { htmlEntries } from "./site-entries";
import { linkedBinaryAssets } from "./linked-binary-assets";
import { siteTextConstants } from "./site-text-constants";
import { siteGuard } from "./site-guard";
import { svgMedia } from "./svg-media";
import { writeRelease } from "./site-release";
import { independentSite } from "./independent-site";

const [command, slug] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Ungültiger Website-Slug");
const root = resolve("all_websites", slug);
if ((existsSync("all_websites") && lstatSync("all_websites").isSymbolicLink()) || (existsSync(root) && lstatSync(root).isSymbolicLink())) {
  throw new Error("Website-Verzeichnis darf kein Symlink sein");
}
if (!existsSync(resolve(root, "index.html"))) throw new Error("Website fehlt");
const port = Number(process.env.SITE_PREVIEW_PORT ?? "4173");
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Ungültiger Vorschau-Port");
const configuration = {
  root,
  configFile: false as const,
  assetsInclude: ["**/*.svgz", "**/*.{zip,doc,xls,ppt,docx,xlsx,pptx,odt,ods,odp,rtf,csv,bin}"],
  plugins: [siteTextConstants(root), svgMedia()],
  server: { host: "127.0.0.1", port, strictPort: true },
};
const releaseCommit = process.env.SITE_RELEASE_COMMIT;
const releaseSequence = process.env.SITE_RELEASE_SEQUENCE;
if (Boolean(releaseCommit) !== Boolean(releaseSequence)) throw new Error("Commit und Veröffentlichungsfolge gemeinsam angeben");
if (releaseCommit && (!/^[a-f0-9]{40}$/.test(releaseCommit) || !/^\d{1,12}$/.test(releaseSequence ?? ""))) {
  throw new Error("Ungültige Release-Version");
}
const working = command === "build-working";
const workingVersion = process.env.SITE_WORKING_VERSION;
if (working && (!workingVersion || !/^[a-f0-9]{40}$/.test(workingVersion) || releaseCommit)) throw new Error("Arbeitsversion erforderlich");
const base = working
  ? `/_releases/000000000000-${workingVersion}/`
  : releaseCommit
    ? `/_releases/${releaseSequence?.padStart(12, "0")}-${releaseCommit}/`
    : "/";
if (existsSync(resolve(root, "package.json"))) {
  independentSite(root, slug, command, base, port);
} else if (command === "build" || working) {
  const logger = createLogger();
  await build({
    ...configuration,
    customLogger: logger,
    plugins: [siteTextConstants(root), svgMedia(), siteGuard(root), linkedBinaryAssets(root)],
    worker: { plugins: () => [svgMedia(), siteGuard(root)] },
    css: { postcss: { plugins: [] } },
    base,
    build: {
      outDir: resolve("dist", slug),
      emptyOutDir: true,
      assetsInlineLimit: 0,
      rollupOptions: { input: htmlEntries(root) },
    },
  });
  if (logger.hasWarned && !working) throw new Error(`all_websites/${slug}/index.html: Website-Build enthält Warnungen`);
  if (!working) writeRelease(slug, releaseCommit, releaseSequence);
} else if (command === "preview") {
  const server = await createServer(configuration);
  await server.listen();
  server.printUrls();
} else {
  throw new Error("Unbekannter Befehl");
}
