import re
import shutil
import sys
from pathlib import Path

from storage import active_release, site_lock, sync_directory, validate_slug

slug, version, sequence_text, location, confirmation = sys.argv[1:]
validate_slug(slug)
if len(slug) > 80 or not re.fullmatch(r"[0-9a-f]{40}", version) or not re.fullmatch(r"\d{1,12}", sequence_text):
    raise SystemExit("Eindeutige Vorschauversion erforderlich")
sequence = int(sequence_text)
if confirmation != f"PURGE:{slug}:{sequence}:{version}":
    raise SystemExit("Versionsgebundene ausdrückliche Vorschau-Löschbestätigung erforderlich")
storage = Path(location)
if storage.is_symlink() or not storage.is_dir():
    raise SystemExit("Verwalteter Vorschau-Speicher erforderlich")
with site_lock(storage, slug):
    site, retiring = storage / slug, storage / ".retiring"
    if site.is_symlink() or retiring.is_symlink():
        raise SystemExit("Vorschauverzeichnisse dürfen keine Verknüpfungen sein")
    if site.exists() and active_release(site) != (sequence, version):
        raise SystemExit("Vorschaustand wurde geändert; aktuelle Version bleibt erhalten")
    retiring.mkdir(exist_ok=True)
    removed = retiring / f"{slug}-{sequence:012d}-{version}"
    if removed.is_symlink():
        raise SystemExit("Bereinigungspfad darf keine Verknüpfung sein")
    if site.exists():
        if removed.exists():
            raise SystemExit("Widersprüchliche gleichzeitige Vorschau-Bereinigung")
        site.rename(removed)
        sync_directory(storage)
        sync_directory(retiring)
    if removed.exists():
        shutil.rmtree(removed)
        sync_directory(retiring)
    archives = storage / ".deleted"
    if archives.is_symlink():
        raise SystemExit("Vorschauarchiv darf keine Verknüpfung sein")
    if archives.exists():
        for entry in archives.iterdir():
            if re.fullmatch(re.escape(slug) + r"-[0-9a-f]{32}", entry.name):
                if entry.is_symlink() or not entry.is_dir():
                    raise SystemExit("Ungültiges Vorschauarchiv")
                shutil.rmtree(entry)
        sync_directory(archives)
print(f"{slug}: Zugeordnete Vorschau-Artefakte einschließlich älterer Releases vollständig entfernt.")
