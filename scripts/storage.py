import fcntl
import hashlib
import json
import os
import re
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

slug_pattern = r"[a-z0-9]+(?:-[a-z0-9]+)*"
release_pattern = r"releases/(\d{12})-([0-9a-f]{40})"


def validate_slug(slug):
    if not re.fullmatch(slug_pattern, slug):
        raise ValueError("Ungültiger Website-Slug")


@contextmanager
def site_lock(storage: Path, slug: str):
    validate_slug(slug)
    directory = storage / ".locks"
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / f"{slug}.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def digest_tree(directory):
    if directory.is_symlink():
        raise ValueError("Artefaktwurzel darf kein Symlink sein")
    records = {}
    for path in sorted(directory.rglob("*")):
        if path.is_symlink():
            raise ValueError("Artefakte dürfen keine Symlinks enthalten")
        if path.is_file():
            records[str(path.relative_to(directory))] = hashlib.sha256(path.read_bytes()).hexdigest()
    if "index.html" not in records:
        raise ValueError("Artefakt enthält keine index.html")
    return records


def validate_publication(directory, slug, version, sequence):
    path = directory / ".website-release.json"
    if not path.exists():
        return
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 4096:
        raise ValueError("Website-Veröffentlichungsnachweis ist ungültig")
    record = json.loads(path.read_text())
    if not isinstance(record, dict) or set(record) != {"version", "slug", "commit", "sequence", "source_tree"}:
        raise ValueError("Website-Veröffentlichungsnachweis ist unvollständig")
    if type(record["version"]) is not int or record["version"] != 1 or type(record["sequence"]) is not int:
        raise ValueError("Website-Veröffentlichungsnachweis hat keine gültige Version")
    if record["slug"] != slug or record["commit"] != version or record["sequence"] != sequence:
        raise ValueError("Website-Veröffentlichungsnachweis gehört zu einem anderen Artefakt")
    if not isinstance(record["source_tree"], str) or not re.fullmatch("[0-9a-f]{40}", record["source_tree"]):
        raise ValueError("Website-Quellversion ist ungültig")


def active_release(site):
    current = site / "current"
    if not current.is_symlink():
        if current.exists():
            raise ValueError("current muss ein verwalteter Symlink sein")
        return None
    value = os.readlink(current)
    match = re.fullmatch(release_pattern, value)
    if not match:
        raise ValueError("Ungültiger aktiver Release-Pfad")
    return int(match[1]), match[2]


def sync_directory(directory):
    descriptor = os.open(directory, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)


def record_first_publication(site, legacy=True):
    marker = site / ".first-published-at"
    if marker.is_symlink() or marker.exists() and (not marker.is_file() or marker.stat().st_size > 100):
        raise ValueError("Ungültiger erster Veröffentlichungszeitpunkt")
    if marker.exists():
        value = datetime.fromisoformat(marker.read_text().strip())
        if value.tzinfo is None:
            raise ValueError("Erster Veröffentlichungszeitpunkt benötigt eine Zeitzone")
        return
    if not active_release(site):
        return
    timestamps = [(site / "current").lstat().st_mtime]
    if legacy:
        for path in (site / "releases").iterdir():
            if re.fullmatch(r"\d{12}-[0-9a-f]{40}", path.name) and not path.is_symlink() and path.is_dir():
                timestamps.append(path.stat().st_mtime)
    timestamp = datetime.fromtimestamp(min(timestamps), timezone.utc).isoformat()
    with marker.open("x") as output:
        output.write(timestamp + "\n")
        output.flush()
        os.fsync(output.fileno())
    sync_directory(site)
