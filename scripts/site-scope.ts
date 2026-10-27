import { existsSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

function physicalPath(path: string): string {
  const suffix: string[] = [];
  let existing = resolve(path);
  while (!existsSync(existing) && dirname(existing) !== existing) {
    suffix.unshift(existing.slice(dirname(existing).length + 1));
    existing = dirname(existing);
  }
  return resolve(realpathSync(existing), ...suffix);
}

export class SiteScope {
  readonly root: string;
  readonly repository: string;
  readonly allowed: string[];

  constructor(root: string) {
    this.root = physicalPath(root);
    this.repository = resolve(root, "../..");
    this.allowed = [this.root, resolve(this.repository, "shared"), resolve(this.repository, "node_modules")].map(physicalPath);
  }

  reject(importer: string): never {
    const path = importer.startsWith(this.root + sep)
      ? relative(this.repository, importer.split("?")[0])
      : relative(this.repository, this.root) + "/index.html";
    throw new Error(`${path}: Website-Dateiverweis liegt außerhalb des erlaubten Bereichs`);
  }

  file(path: string, importer: string): void {
    const actual = physicalPath(path);
    if (!this.allowed.some((root) => actual === root || actual.startsWith(root + sep))) this.reject(importer);
  }

  resolved(id: string, importer: string): void {
    if (id.startsWith("\0")) return;
    const path = id.split(/[?#]/)[0];
    if (isAbsolute(path)) this.file(path, importer);
  }

  resource(value: string, importer: string, allowData = true): string | undefined {
    let address = value.trim();
    if (/^data:/i.test(address)) {
      if (!allowData) this.reject(importer);
      return;
    }
    for (let count = 0; count < 3; count += 1) {
      try {
        const decoded = decodeURIComponent(address);
        if (decoded === address) break;
        address = decoded;
      } catch {
        this.reject(importer);
      }
    }
    address = address.replaceAll("\\", "/");
    if (/^data:/i.test(address) && !allowData) this.reject(importer);
    if (!address || address.startsWith("#") || address.startsWith("//") || /^(?:https?:|data:|mailto:|tel:|blob:)/i.test(address)) return;
    if (/^[a-z][a-z\d+.-]*:/i.test(address) || address.startsWith("/@fs/")) this.reject(importer);
    address = address.replace(/^!/, "").split(/[?#]/)[0];
    const wildcard = [...address].findIndex((character) => "*[]{}".includes(character));
    if (wildcard !== -1) address = address.slice(0, wildcard);
    const candidate = address.startsWith("/") ? resolve(this.root, "." + address) : resolve(dirname(importer.split("?")[0]), address);
    this.file(candidate, importer);
    return candidate;
  }
}
