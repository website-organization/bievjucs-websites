import io
import re
import shlex
import sys
import tarfile
import uuid
from pathlib import Path

from remote import command, connection
from storage import digest_tree, validate_publication, validate_slug

action, slug, *arguments = sys.argv[1:]
validate_slug(slug)
if action not in {"publish", "delete", "purge", "working", "working-delete"}:
    raise SystemExit("Unbekannte Veröffentlichungsaktion")
if action == "working-delete" and (len(arguments) != 1 or not arguments[0].isdecimal() or not 0 < int(arguments[0]) <= 2147483647):
    raise SystemExit("Eindeutiger Auftrag erforderlich")
if action == "working":
    version, build_id, number, source_sha256 = arguments
    if not re.fullmatch(r"[0-9a-f]{40}", version) or not re.fullmatch(r"[0-9a-f]{64}", source_sha256):
        raise SystemExit("Gültige Arbeitsversion erforderlich")
    if any(not value.isdecimal() or not 0 < int(value) <= 2147483647 for value in [build_id, number]):
        raise SystemExit("Auftrag und Schleife erforderlich")
    digest_tree(Path("dist") / slug)
if action == "publish":
    version, sequence = arguments
    if not re.fullmatch("[0-9a-f]{40}", version) or not re.fullmatch(r"\d{1,12}", sequence):
        raise SystemExit("Commit-SHA und numerische Veröffentlichungsfolge erforderlich")
    digest_tree(Path("dist") / slug)
    validate_publication(Path("dist") / slug, slug, version, int(sequence))
elif action == "purge":
    version, sequence, confirmation = arguments
    if not re.fullmatch("[0-9a-f]{40}", version) or not re.fullmatch(r"\d{1,12}", sequence):
        raise SystemExit("Eindeutige Vorschauversion erforderlich")
    if confirmation != f"PURGE:{slug}:{int(sequence)}:{version}":
        raise SystemExit("Versionsgebundene Vorschau-Löschbestätigung erforderlich")
elif action == "delete" and arguments != [f"DELETE:{slug}"]:
    raise SystemExit("Explizite Löschbestätigung erforderlich")
options, destination, port, storage = connection()
workspace = f"{storage}/.incoming/{slug}-{uuid.uuid4().hex}"
archive = io.BytesIO()
with tarfile.open(fileobj=archive, mode="w:gz") as package:
    for name in ["storage.py", "publish.py", "delete_published.py", "purge_demo.py", "working_preview.py", "remove_working_preview.py"]:
        package.add(Path("scripts") / name, arcname=f"scripts/{name}")
    if action in {"publish", "working"}:
        package.add(Path("dist") / slug, arcname=f"dist/{slug}")
quoted = shlex.quote(workspace)
program = {
    "publish": "publish.py",
    "delete": "delete_published.py",
    "purge": "purge_demo.py",
    "working": "working_preview.py",
    "working-delete": "remove_working_preview.py",
}[action]
parameters = [slug, version, storage, sequence] if action == "publish" else [slug, storage, arguments[0]]
if action == "working-delete":
    parameters = [slug, storage, arguments[0]]
if action == "working":
    parameters = [slug, version, storage, build_id, number, source_sha256]
if action == "purge":
    parameters = [slug, version, sequence, storage, confirmation]
operation = shlex.join(["python3", f"scripts/{program}", *parameters])
cleanup = shlex.quote(f"rm -rf -- {quoted}")
script = f"set -eu; umask 022; trap {cleanup} EXIT; mkdir -p {quoted}; tar -xz -C {quoted}; cd {quoted}; {operation}"
command(options, destination, port, script, archive.getvalue())
