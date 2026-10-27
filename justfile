set positional-arguments

setup:
    test -d .venv || python3 -m venv .venv
    .venv/bin/pip install ruff==0.14.3
    npm install --package-lock=false --no-audit --no-fund

lint-changed:
    .venv/bin/python scripts/lint_changed.py

build-site slug:
    node --import tsx scripts/site.ts build "$1"

preview-site slug:
    node --import tsx scripts/site.ts preview "$1"

affected-sites before after:
    node --import tsx scripts/affected.ts "$1" "$2"

format-source *files:
    node_modules/.bin/prettier --write "$@"

format-python *files:
    .venv/bin/ruff format "$@"

typecheck:
    node_modules/.bin/tsc --noEmit

manual-python file:
    .venv/bin/python "$1"

check-previews:
    curl --fail --silent --show-error --output /dev/null http://127.0.0.1:4173/
    curl --fail --silent --show-error --output /dev/null http://127.0.0.1:4174/
