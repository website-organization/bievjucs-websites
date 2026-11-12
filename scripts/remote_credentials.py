import os
import secrets
import stat
from contextlib import contextmanager, suppress


def credential_value(variable):
    value = os.environ.get(variable)
    filename = os.environ.get(variable + "_FILE")
    if value and filename:
        raise ValueError(f"{variable} nur direkt oder als Datei konfigurieren")
    if filename:
        descriptor = os.open(filename, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        with os.fdopen(descriptor, "rb") as source:
            details = os.fstat(source.fileno())
            if not stat.S_ISREG(details.st_mode) or details.st_size > 65536:
                raise ValueError(f"{variable} benötigt eine begrenzte reguläre Datei")
            if variable == "WEBSITES_SSH_KEY" and details.st_mode & 0o077:
                raise ValueError("Privater Publisher-Schlüssel benötigt private Dateirechte")
            content = source.read(65537)
            if len(content) > 65536:
                raise ValueError(f"{variable} benötigt eine begrenzte reguläre Datei")
            value = content.decode("utf-8")
    if not value or not value.strip():
        raise ValueError(f"{variable} fehlt")
    if len(value.encode("utf-8")) > 65536:
        raise ValueError(f"{variable} benötigt eine begrenzte reguläre Datei")
    return value.rstrip() + "\n"


@contextmanager
def credential_directory():
    with suppress(FileExistsError):
        os.mkdir(".local", 0o700)
    parent = os.open(".local", os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        with suppress(FileExistsError):
            os.mkdir("ssh", 0o700, dir_fd=parent)
        directory = os.open("ssh", os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=parent)
        try:
            os.fchmod(directory, 0o700)
            yield directory
        finally:
            os.close(directory)
    finally:
        os.close(parent)


def write_credential(directory, name, value):
    try:
        details = os.stat(name, dir_fd=directory, follow_symlinks=False)
    except FileNotFoundError:
        pass
    else:
        if not stat.S_ISREG(details.st_mode) or details.st_nlink != 1:
            raise ValueError("SSH-Zieldatei muss eine unverknüpfte reguläre Datei sein")
    temporary = ".credential-" + secrets.token_hex(16)
    descriptor = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600, dir_fd=directory)
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8") as output:
            output.write(value)
        os.replace(temporary, name, src_dir_fd=directory, dst_dir_fd=directory)
    finally:
        with suppress(FileNotFoundError):
            os.unlink(temporary, dir_fd=directory)


def prepare_credentials():
    values = [("identity", credential_value("WEBSITES_SSH_KEY")), ("known_hosts", credential_value("WEBSITES_SSH_HOST_KEYS"))]
    with credential_directory() as directory:
        for name, value in values:
            write_credential(directory, name, value)
