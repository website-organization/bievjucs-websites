import json
import os
import re
import shutil
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

from storage import active_release, digest_tree, site_lock, sync_directory, validate_slug

slug, version, location, build_text, round_text, source_sha256 = sys.argv[1:]
validate_slug(slug)
if not re.fullmatch(r"[0-9a-f]{40}", version) or not re.fullmatch(r"[0-9a-f]{64}", source_sha256):
    raise SystemExit("Eindeutiger Arbeitsstand erforderlich")
if any(not value.isdecimal() or not 0 < int(value) <= 2147483647 for value in [build_text, round_text]):
    raise SystemExit("Auftrag und Schleife erforderlich")
storage = Path(location)
if storage.is_symlink() or not storage.is_dir():
    raise SystemExit("Verwalteter Vorschau-Speicher erforderlich")
build_id, number = int(build_text), int(round_text)
record = {
    "slug": slug,
    "commit": version,
    "sequence": 0,
    "source_tree": version,
    "build_id": build_id,
    "round": number,
    "source_sha256": source_sha256,
    "created_at": datetime.now(timezone.utc).isoformat(),
}
source = Path("dist") / slug
fingerprints = digest_tree(source)
with site_lock(storage, slug):
    site = storage / slug
    releases, metadata = site / "releases", site / "working.json"
    if any(path.is_symlink() for path in [site, releases, metadata]):
        raise SystemExit("Arbeitsvorschau darf keine fremden Verzeichnisverknüpfungen verwenden")
    releases.mkdir(parents=True, exist_ok=True)
    if metadata.exists() and metadata.stat().st_size > 8192:
        raise SystemExit("Arbeitsvorschau-Metadaten sind ungültig")
    previous = json.loads(metadata.read_text()) if metadata.exists() else None
    if previous and (
        not re.fullmatch(r"[a-f0-9]{40}", previous.get("commit", "")) or any(type(previous.get(key)) is not int for key in ["build_id", "round"])
    ):
        raise SystemExit("Arbeitsvorschau-Metadaten sind ungültig")
    if previous and (previous["build_id"], previous["round"]) > (build_id, number):
        raise SystemExit("Neuere Arbeitsvorschau bleibt erhalten")
    destination = releases / ("000000000000-" + version)
    temporary = releases / (".working-" + uuid.uuid4().hex)
    pending = site / (".working-meta-" + uuid.uuid4().hex)
    try:
        if destination.is_symlink():
            raise SystemExit("Arbeitsversion darf keine Verknüpfung sein")
        if destination.exists():
            if digest_tree(destination) != fingerprints:
                raise SystemExit("Arbeitsversion wurde verändert")
        else:
            shutil.copytree(source, temporary)
            temporary.chmod(0o755)
            for path in temporary.rglob("*"):
                path.chmod(0o755 if path.is_dir() else 0o644)
            if digest_tree(temporary) != fingerprints:
                raise SystemExit("Arbeitsvorschau wurde unvollständig übertragen")
            os.replace(temporary, destination)
        pending.write_text(json.dumps(record) + "\n")
        pending.chmod(0o644)
        os.replace(pending, metadata)
        sync_directory(site)
        if previous and previous["commit"] != version:
            old = releases / ("000000000000-" + previous["commit"])
            if old.exists() and not old.is_symlink() and active_release(site) != (0, previous["commit"]):
                shutil.rmtree(old)
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)
        pending.unlink(missing_ok=True)
print(f"{slug}: Arbeitsvorschau für Auftrag {build_id}, Schleife {number} bereitgestellt; Freigabestand unverändert.")
