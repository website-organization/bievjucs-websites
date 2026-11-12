import os
import re
import subprocess

from remote_credentials import prepare_credentials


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
    prepare_credentials()
    options = ["-i", ".local/ssh/identity", "-o", "UserKnownHostsFile=.local/ssh/known_hosts", "-o", "StrictHostKeyChecking=yes"]
    options += ["-o", "BatchMode=yes"]
    options += ["-o", "ConnectTimeout=20", "-o", "IdentitiesOnly=yes"]
    return options, f"{user}@{host}", port, storage


def command(options, destination, port, script, payload=None):
    return subprocess.run(["ssh", *options, "-p", port, destination, script], input=payload, check=True)
