import os
import sys
import uuid
from pathlib import Path

from storage import site_lock, sync_directory, validate_slug

slug, location, confirmation = sys.argv[1:]
validate_slug(slug)
if confirmation != f"DELETE:{slug}":
    raise SystemExit("Explizite Bestätigung DELETE:<slug> erforderlich")
storage = Path(location).resolve()
with site_lock(storage, slug):
    site = storage / slug
    if not site.exists():
        raise SystemExit("Veröffentlichte Website fehlt")
    if site.is_symlink():
        raise SystemExit("Website-Speicher darf kein Symlink sein")
    tombstones = storage / ".deleted"
    tombstones.mkdir(exist_ok=True)
    os.replace(site, tombstones / f"{slug}-{uuid.uuid4().hex}")
    sync_directory(storage)
print(f"{slug}: Explizit entfernt; Artefakte bleiben im Wiederherstellungsordner erhalten.")
