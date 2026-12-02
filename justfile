set positional-arguments

prepare-python:
    test -d .venv || python3 -m venv .venv
    .venv/bin/pip install ruff==0.14.3

setup: prepare-python
    npm install --package-lock=false --no-audit --no-fund

lint-changed:
    .venv/bin/python scripts/lint_changed.py

build-site slug:
    node --import tsx scripts/site.ts build "$1"

release-sequence commit:
    node --import tsx scripts/release-sequence.ts "$1"

preview-site slug:
    node --import tsx scripts/site.ts preview "$1"

browser *arguments:
    playwright-cli "$@"

affected-sites before after:
    node --import tsx scripts/affected.ts "$1" "$2"

format-source *files:
    node_modules/.bin/prettier --config .prettierrc.json --no-editorconfig --write "$@"

format-prepared request:
    node --import tsx scripts/format-prepared.ts "$1"

format-python *files:
    .venv/bin/ruff format "$@"

check-styles *files:
    node --import tsx scripts/check-styles.ts "$@"

typecheck:
    node --import tsx scripts/typecheck.ts

manual-python file:
    .venv/bin/python "$1"

check-previews:
    curl --fail --silent --show-error --output /dev/null http://127.0.0.1:4173/
    curl --fail --silent --show-error --output /dev/null http://127.0.0.1:4174/

publish-local slug version sequence="0":
    .venv/bin/python scripts/publish.py "$1" "$2" .local/webstore "$3"

delete-local slug confirmation:
    .venv/bin/python scripts/delete_published.py "$1" .local/webstore "$2"

publish-site slug version sequence:
    .venv/bin/python scripts/remote_release.py publish "$1" "$2" "$3"

delete-site slug confirmation:
    .venv/bin/python scripts/remote_release.py delete "$1" "$2"

purge-demo slug version sequence confirmation:
    .venv/bin/python scripts/remote_release.py purge "$1" "$2" "$3" "$4"

purge-demo-local slug version sequence confirmation:
    .venv/bin/python scripts/purge_demo.py "$1" "$2" "$3" .local/webstore "$4"

check-workflows:
    .venv/bin/python scripts/check_workflows.py

build-working-site slug version:
    SITE_WORKING_VERSION="$2" node --import tsx scripts/site.ts build-working "$1"
