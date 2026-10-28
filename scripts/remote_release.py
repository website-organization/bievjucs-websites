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
if action not in {"publish", "delete", "purge"}:
    raise SystemExit("Unbekannte Veröffentlichungsaktion")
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
elif arguments != [f"DELETE:{slug}"]:
    raise SystemExit("Explizite Löschbestätigung erforderlich")
options, destination, port, storage = connection()
workspace = f"{storage}/.incoming/{slug}-{uuid.uuid4().hex}"
archive = io.BytesIO()
with tarfile.open(fileobj=archive, mode="w:gz") as package:
    for name in ["storage.py", "publish.py", "delete_published.py", "purge_demo.py"]:
        package.add(Path("scripts") / name, arcname=f"scripts/{name}")
    if action == "publish":
        package.add(Path("dist") / slug, arcname=f"dist/{slug}")
quoted = shlex.quote(workspace)
extract = f"umask 022; mkdir -p {quoted} && tar -xz -C {quoted}"
try:
    command(options, destination, port, extract, archive.getvalue())
    program = {"publish": "publish.py", "delete": "delete_published.py", "purge": "purge_demo.py"}[action]
    parameters = [slug, version, storage, sequence] if action == "publish" else [slug, storage, arguments[0]]
    if action == "purge":
        parameters = [slug, version, sequence, storage, confirmation]
    operation = shlex.join(["python3", f"scripts/{program}", *parameters])
    command(options, destination, port, f"cd {quoted} && {operation}")
finally:
    command(options, destination, port, f"rm -rf -- {quoted}")
