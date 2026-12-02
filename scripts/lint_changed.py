import os
import re
import subprocess
from pathlib import Path

from independent_checks import check_independent_projects, independent_root


def run(*arguments):
    subprocess.run(arguments, check=True)


def git_files(*arguments):
    result = subprocess.run(["git", *arguments], check=True, capture_output=True)
    return set(result.stdout.decode().strip("\0").split("\0")) - {""}


def main():
    files = git_files("ls-files", "-z", "--cached", "--others", "--exclude-standard")
    existing = [Path(name) for name in sorted(files) if Path(name).is_file()]
    for path in existing:
        if path.name == "package-lock.json" and independent_root(path) is not None:
            continue
        if path.suffix.lower() in {
            ".png",
            ".jpg",
            ".jpeg",
            ".webp",
            ".gif",
            ".ico",
            ".woff2",
            ".mp4",
            ".svgz",
            ".avif",
            ".webm",
            ".ogg",
            ".wav",
            ".mp3",
            ".pdf",
            ".zip",
            ".doc",
            ".xls",
            ".ppt",
            ".docx",
            ".xlsx",
            ".pptx",
            ".odt",
            ".ods",
            ".odp",
            ".rtf",
            ".csv",
            ".bin",
        }:
            continue
        lines = path.read_text().splitlines()
        if len(lines) > 150 or any(len(line) > 150 for line in lines):
            raise SystemExit(f"Dateigrenze verletzt: {path}")
        if path.suffix in {".js", ".jsx"}:
            raise SystemExit(f"TypeScript erforderlich: {path}")
    changed = git_files("ls-files", "-z", "--others", "--exclude-standard")
    has_commit = subprocess.run(["git", "rev-parse", "--verify", "HEAD"], capture_output=True).returncode == 0
    if has_commit:
        changed |= git_files("diff", "HEAD", "--name-only", "-z", "--diff-filter=ACMR")
    else:
        changed |= files
    base = os.environ.get("LINT_BASE_SHA")
    if base:
        if not re.fullmatch("[0-9a-f]{40}", base):
            raise SystemExit("LINT_BASE_SHA muss eine Commit-SHA sein")
        changed |= files if set(base) == {"0"} else git_files("diff", base, "HEAD", "--name-only", "-z", "--diff-filter=ACMR")
    check_independent_projects(changed)
    changed = {name for name in changed if independent_root(name) is None}
    shared_files = {name for name in files if independent_root(name) is None}
    if changed & {"pyproject.toml", "requirements.txt"}:
        changed |= {name for name in shared_files if name.endswith(".py")}
    if changed & {"tsconfig.json", "eslint.config.ts", "package.json", ".prettierrc.json"}:
        changed |= {name for name in shared_files if name.endswith((".ts", ".tsx"))}
    if changed & {".htmlvalidate.json", ".prettierrc.json"}:
        changed |= {name for name in shared_files if name.endswith(".html")}
    changed_paths = [name for name in sorted(changed) if Path(name).is_file()]
    python_files = [name for name in changed_paths if name.endswith(".py")]
    typescript_files = [name for name in changed_paths if name.endswith((".ts", ".tsx"))]
    html_files = [name for name in changed_paths if name.endswith(".html")]
    css_files = [name for name in changed_paths if name.endswith(".css")]
    if python_files:
        run(".venv/bin/ruff", "check", *python_files)
        run(".venv/bin/ruff", "format", "--check", *python_files)
    if typescript_files:
        run("node_modules/.bin/eslint", "--max-warnings", "0", *typescript_files)
        run("just", "typecheck")
    if html_files:
        run("node_modules/.bin/html-validate", *html_files)
    if css_files or html_files:
        run("just", "check-styles", *css_files, *html_files)
    if typescript_files or html_files:
        run("node_modules/.bin/prettier", "--check", *typescript_files, *html_files)


if __name__ == "__main__":
    main()
