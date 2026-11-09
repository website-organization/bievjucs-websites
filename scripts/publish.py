import os
import re
import shutil
import sys
import uuid
from pathlib import Path

from storage import active_release, digest_tree, record_first_publication, site_lock, sync_directory, validate_publication, validate_slug

slug, version, location, sequence_text = sys.argv[1:]
validate_slug(slug)
if not re.fullmatch("[0-9a-f]{40}", version) or not re.fullmatch(r"\d{1,12}", sequence_text):
    raise SystemExit("Commit-SHA und numerische Veröffentlichungsfolge erforderlich")
sequence = int(sequence_text)
source = Path("dist") / slug
fingerprints = digest_tree(source)
validate_publication(source, slug, version, sequence)
storage = Path(location).resolve()
with site_lock(storage, slug):
    site = storage / slug
    if site.is_symlink():
        raise SystemExit("Website-Speicher darf kein Symlink sein")
    releases = site / "releases"
    if releases.is_symlink():
        raise SystemExit("Release-Speicher darf kein Symlink sein")
    releases.mkdir(parents=True, exist_ok=True)
    active = active_release(site)
    if active:
        record_first_publication(site)
    if active and active[0] > sequence:
        print(f"{slug}: Neuere Veröffentlichung bleibt aktiv.")
        raise SystemExit(0)
    if active and active[0] == sequence and active[1] != version:
        raise SystemExit("Veröffentlichungsfolge ist bereits einer anderen Version zugeordnet")
    release = releases / f"{sequence:012d}-{version}"
    temporary = releases / f".upload-{uuid.uuid4().hex}"
    switch = site / f".current-{uuid.uuid4().hex}"
    try:
        if release.exists():
            if digest_tree(release) != fingerprints:
                raise SystemExit("Versionierte Artefakte sind unveränderlich")
            if active == (sequence, version):
                print(f"{slug}: Geprüfte Version ist bereits aktiv.")
                raise SystemExit(0)
        else:
            shutil.copytree(source, temporary)
            temporary.chmod(0o755)
            for path in temporary.rglob("*"):
                if path.is_file():
                    path.chmod(0o644)
                    with path.open("rb") as uploaded:
                        os.fsync(uploaded.fileno())
                elif path.is_dir():
                    path.chmod(0o755)
            for directory in sorted((path for path in temporary.rglob("*") if path.is_dir()), key=lambda path: len(path.parts), reverse=True):
                sync_directory(directory)
            sync_directory(temporary)
            if digest_tree(temporary) != fingerprints:
                raise SystemExit("Artefaktübertragung ist unvollständig")
            os.replace(temporary, release)
            sync_directory(releases)
        switch.symlink_to(f"releases/{release.name}")
        os.replace(switch, site / "current")
        sync_directory(site)
        record_first_publication(site, legacy=False)
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)
        switch.unlink(missing_ok=True)
print(f"{slug}: Version {version} atomar veröffentlicht.")
