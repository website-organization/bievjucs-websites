import subprocess
from pathlib import Path


def independent_root(path):
    parts = Path(path).parts
    if len(parts) < 3 or parts[0] != "all_websites":
        return None
    directory = Path(*parts[:2])
    return directory if (directory / "package.json").is_file() else None


def check_independent_projects(paths):
    directories = {directory for path in paths if (directory := independent_root(path)) is not None}
    for directory in sorted(directories):
        if directory.is_symlink():
            raise ValueError("Website-Projekt darf keine Verknüpfung sein")
        for recipe in ("setup", "lint", "typecheck", "format-check", "file-limits"):
            subprocess.run(["just", recipe], cwd=directory, check=True)
