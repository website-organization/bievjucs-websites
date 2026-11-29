import json
import re
import shutil
import sys
from pathlib import Path

from storage import active_release, site_lock, sync_directory, validate_slug

slug, location, build_text = sys.argv[1:]
validate_slug(slug)
if not build_text.isdecimal() or not 0 < int(build_text) <= 2147483647:
    raise SystemExit("Eindeutiger Auftrag erforderlich")
storage = Path(location)
if storage.is_symlink() or not storage.is_dir():
    raise SystemExit("Verwalteter Vorschau-Speicher erforderlich")
with site_lock(storage, slug):
    site = storage / slug
    metadata, releases = site / "working.json", site / "releases"
    if any(path.is_symlink() for path in [site, metadata, releases]):
        raise SystemExit("Arbeitsvorschau darf keine Verzeichnisverknüpfungen verwenden")
    if metadata.exists():
        if metadata.stat().st_size > 8192:
            raise SystemExit("Arbeitsvorschau-Metadaten sind ungültig")
        record = json.loads(metadata.read_text())
        if type(record.get("build_id")) is not int or not re.fullmatch(r"[a-f0-9]{40}", record.get("commit", "")):
            raise SystemExit("Arbeitsvorschau-Metadaten sind ungültig")
        if record["build_id"] != int(build_text):
            raise SystemExit("Arbeitsvorschau eines anderen Auftrags bleibt erhalten")
        release = releases / ("000000000000-" + record["commit"])
        if release.is_symlink() or active_release(site) == (0, record["commit"]):
            raise SystemExit("Arbeitsversion ist nicht eindeutig vom Freigabestand getrennt")
        if release.exists():
            shutil.rmtree(release)
        metadata.unlink()
        sync_directory(site)
    if releases.exists() and not any(releases.iterdir()):
        releases.rmdir()
    if site.exists() and not any(site.iterdir()):
        site.rmdir()
print(f"{slug}: Arbeitsvorschau von Auftrag {build_text} entfernt; Freigabestand bleibt erhalten.")
