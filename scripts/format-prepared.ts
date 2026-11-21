import { constants } from "node:fs";
import { open } from "node:fs/promises";
import path from "node:path";
import { format, resolveConfig, version } from "prettier";

const request = process.argv[2];
if (!request || process.argv.length !== 3 || !path.isAbsolute(request)) throw new Error("Eigener Formatierungsauftrag fehlt");
const input = await open(request, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
let value: unknown;
try {
  const metadata = await input.stat();
  if (!metadata.isFile() || metadata.uid !== process.getuid?.() || (metadata.mode & 0o777) !== 0o600 || metadata.size > 16 * 1024 * 1024)
    throw new Error("Formatierungsauftrag benötigt eine geschützte begrenzte eigene Datei");
  value = JSON.parse(await input.readFile("utf8")) as unknown;
} finally {
  await input.close();
}
if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("Formatierungsauftrag ist ungültig");
const payload = value as Record<string, unknown>;
if (Object.keys(payload).sort().join() !== "files,policy,slug" || payload.policy !== 1) throw new Error("Formatierungsvertrag ist ungültig");
if (typeof payload.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload.slug) || payload.slug.length > 63)
  throw new Error("Formatierungsauftrag benötigt genau eine eigene Website");
if (typeof payload.files !== "object" || payload.files === null || Array.isArray(payload.files)) throw new Error("Vorbereitete Texte fehlen");
const files = Object.entries(payload.files);
if (!files.length || files.length > 1000) throw new Error("Vorbereitete Texte überschreiten die Dateigrenze");
const options = await resolveConfig(request, { config: path.resolve(".prettierrc.json"), editorconfig: false });
if (!options) throw new Error("Root-Formatierungskonfiguration fehlt");
let total = 0;
const result: Record<string, string> = {};
for (const [name, content] of files) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9][A-Za-z0-9_.-]*)*\.(?:html|tsx?)$/.test(name))
    throw new Error("Vorbereiteter Text benötigt einen eigenen relativen Modulpfad");
  if (name.length > 150 || name.split("/").some((part) => ["..", "node_modules", "all_websites", "dist"].includes(part.toLowerCase())))
    throw new Error("Vorbereiteter Text benötigt einen eigenen relativen Modulpfad");
  if (typeof content !== "string" || content.includes("\0")) throw new Error("Vorbereiteter Text ist ungültig");
  total += Buffer.byteLength(content);
  if (total > 8 * 1024 * 1024) throw new Error("Vorbereitete Texte überschreiten die Textgrenze");
  const filepath = path.resolve("all_websites", payload.slug, name);
  const formatted = await format(content, { ...options, filepath });
  if ((await format(formatted, { ...options, filepath })) !== formatted) throw new Error("Root-Formatierung ist nicht stabil");
  result[name] = formatted;
}
const output = await open(request + ".result", constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL, 0o600);
try {
  await output.writeFile(JSON.stringify({ policy: 1, prettier_version: version, files: result }));
} finally {
  await output.close();
}
