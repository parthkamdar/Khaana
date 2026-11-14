#!/usr/bin/env bash
#
# wp.sh — work-package lifecycle. One command per step, compact output, so the
# orchestrator spends tokens on decisions, not on git plumbing.
#
#   ./wp.sh start  WP-001          branch wp/WP-001 off v3, tag the base
#   ./wp.sh verify WP-001 tests    gate Thread A (runs verify.sh from the baseline)
#   ./wp.sh accept-tests WP-001    commit Thread A's tests, tag wp/WP-001/tests
#   ./wp.sh verify WP-001 impl     gate Thread B
#   ./wp.sh accept WP-001          commit impl, ff-merge into v3, log to changelog, clean up
#   ./wp.sh status                 one-line view of every open package
#
# verify prints the review bundle plus the executor's reported deviations, gaps
# and assumptions from .verify/<WP>/<mode>/result.md — one call, everything needed.
# ---------------------------------------------------------------------------
set -euo pipefail
TRUNK="${WP_TRUNK:-v3}"
cd "$(git rev-parse --show-toplevel)"

die() { echo "wp: $*" >&2; exit 1; }
need_wp() { [[ "${1:-}" =~ ^WP-[0-9]{3}[a-z]?$ ]] || die "expected an id like WP-001, got '${1:-}'"; }
# Package title without the "# WP-NNN:" prefix.
title_of() { git show "$TRUNK:packages/$1.md" 2>/dev/null | head -n1 | sed -E 's/^# *(WP-[0-9]+[a-z]?: *)?//'; }

cmd="${1:-}"; shift || true
case "$cmd" in
  start)
    WP="${1:-}"; need_wp "$WP"
    [[ "$(git branch --show-current)" == "$TRUNK" ]] || die "start from $TRUNK"
    [[ -z "$(git status --porcelain)" ]] || die "working tree not clean"
    git cat-file -e "$TRUNK:packages/$WP.md" 2>/dev/null || die "commit packages/$WP.md on $TRUNK first"
    git switch -q -c "wp/$WP"
    git tag "wp/$WP/base"
    echo "started $WP on branch wp/$WP — dispatch Thread A (tests)"
    ;;

  verify)
    WP="${1:-}"; MODE="${2:-}"; need_wp "$WP"
    [[ "$MODE" == tests || "$MODE" == impl ]] || die "mode must be tests|impl"
    if [[ "$MODE" == tests ]]; then BASE="refs/tags/wp/$WP/base"; else BASE="refs/tags/wp/$WP/tests"; fi
    git rev-parse -q --verify "$BASE" >/dev/null || die "missing $BASE"
    set +e
    bash <(git show "$BASE:verify.sh") "$WP" "$MODE" "$BASE" >/dev/null 2>&1
    CODE=$?
    set -e
    DIR=".verify/$WP/$MODE"
    [[ -f "$DIR/review-bundle.md" ]] || die "verify.sh produced no bundle (exit $CODE)"
    cat "$DIR/review-bundle.md"
    if [[ -f "$DIR/result.md" ]]; then
      echo
      echo "---- executor report (status + deviations/gaps/assumptions/not done) ----"
      awk '/^## (Status|Deviations|Gaps|Assumptions|Not done)/{f=1} /^## (What was implemented)/{f=0} f' "$DIR/result.md"
    else
      echo; echo "(no $DIR/result.md from the executor)"
    fi
    exit $CODE
    ;;

  accept-tests)
    WP="${1:-}"; need_wp "$WP"
    grep -q '"status": "pass"' ".verify/$WP/tests/verify-output.json" 2>/dev/null || die "tests gate has not passed"
    git add -A
    git commit -q -m "test($WP): $(title_of "$WP")" -m "Thread A tests, gated by verify.sh (tests mode)."
    git tag "wp/$WP/tests"
    echo "tests locked for $WP — dispatch Thread B (impl)"
    ;;

  accept)
    WP="${1:-}"; need_wp "$WP"
    [[ "$(git branch --show-current)" == "wp/$WP" ]] || die "not on wp/$WP"
    grep -q '"status": "pass"' ".verify/$WP/impl/verify-output.json" 2>/dev/null || die "impl gate has not passed"
    TITLE="$(title_of "$WP")"
    git add -A
    git commit -q -m "feat($WP): $TITLE" -m "Implementation gated by verify.sh (impl mode)."
    git switch -q "$TRUNK"
    git merge -q --ff-only "wp/$WP"
    # Changelog: one line per accepted package, newest first under the log heading.
    LINE="- $(date +%F) · $WP: $TITLE · \`$(git rev-parse --short HEAD)\`"
    python3 - "$LINE" <<'PY'
import sys, re, pathlib
p = pathlib.Path("docs/changelog.md"); line = sys.argv[1]
s = p.read_text()
marker = "## Work packages\n"
if marker not in s:
    s = s.rstrip("\n") + "\n\n" + marker + "\n"
head, tail = s.split(marker, 1)
p.write_text(head + marker + "\n" + line + "\n" + tail.lstrip("\n"))
PY
    git add docs/changelog.md
    git commit -q -m "docs: log $WP in changelog"
    git branch -q -d "wp/$WP"
    git tag -d "wp/$WP/base" "wp/$WP/tests" >/dev/null
    echo "accepted $WP into $TRUNK ($(git rev-parse --short HEAD)) — update docs/STATE.md"
    ;;

  status)
    git for-each-ref --format='%(refname:short)' refs/heads/wp/ | while read -r b; do
      WP="${b#wp/}"
      stage="impl pending"; git rev-parse -q --verify "refs/tags/wp/$WP/tests" >/dev/null || stage="tests pending"
      echo "$WP · $stage · $(title_of "$WP")"
    done
    echo "on: $(git branch --show-current)"
    ;;

  *)
    sed -n '3,15p' "$0"; exit 1 ;;
esac
