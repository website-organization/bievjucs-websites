import fcntl
import hashlib
import os
import re
from contextlib import contextmanager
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
