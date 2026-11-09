import os
import re
import subprocess
from pathlib import Path


def connection():
    host = os.environ.get("WEBSITES_SSH_HOST", "")
    user = os.environ.get("WEBSITES_SSH_USER", "")
    port = os.environ.get("WEBSITES_SSH_PORT", "22")
    storage = os.environ.get("WEBSITES_STORAGE", "/srv/website-project/websites")
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.-]*", host) or not re.fullmatch(r"[a-z_][a-z0-9_-]*", user):
        raise ValueError("SSH-Host und Benutzer fehlen oder sind ungültig")
    if not port.isdecimal() or not 1 <= int(port) <= 65535:
        raise ValueError("Ungültiger SSH-Port")
    if not re.fullmatch(r"/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+", storage):
        raise ValueError("Absoluter Webspeicher-Pfad erforderlich")
    directory = Path(".local/ssh")
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    key = directory / "identity"
    hosts = directory / "known_hosts"
    for path, variable in [(key, "WEBSITES_SSH_KEY"), (hosts, "WEBSITES_SSH_HOST_KEYS")]:
        value = os.environ.get(variable)
        filename = os.environ.get(variable + "_FILE")
        if value and filename:
            raise ValueError(f"{variable} nur direkt oder als Datei konfigurieren")
        if filename:
            source = Path(filename)
            if source.is_symlink() or not source.is_file() or source.stat().st_size > 65536:
                raise ValueError(f"{variable} benötigt eine begrenzte reguläre Datei")
            if variable == "WEBSITES_SSH_KEY" and source.stat().st_mode & 0o077:
                raise ValueError("Privater Publisher-Schlüssel benötigt private Dateirechte")
            value = source.read_text()
        if not value:
            raise ValueError(f"{variable} fehlt")
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(descriptor, "w") as output:
            output.write(value.rstrip() + "\n")
        path.chmod(0o600)
    options = ["-i", str(key), "-o", f"UserKnownHostsFile={hosts}", "-o", "StrictHostKeyChecking=yes", "-o", "BatchMode=yes"]
    options += ["-o", "ConnectTimeout=20", "-o", "IdentitiesOnly=yes"]
    return options, f"{user}@{host}", port, storage


def command(options, destination, port, script, payload=None):
    return subprocess.run(["ssh", *options, "-p", port, destination, script], input=payload, check=True)
