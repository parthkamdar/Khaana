#!/usr/bin/env bash
#
# verify.sh — mechanical verification gate for one thread of a work package.
#
# Usage:  ./verify.sh <WP-id> <tests|impl> [baseline-ref]
#
#   tests  Thread A (test authoring). Only the package's "## Test files" may
#          change. Tests are expected to fail (no implementation yet), so only
#          integrity gates + lint run.
#   impl   Thread B (implementation). Only "## Files in scope" may change; test
#          files are frozen. typecheck + lint + test + build must all pass.
#
#   baseline defaults: tests → refs/tags/wp/<WP>/base, impl → refs/tags/wp/<WP>/tests
#
# The orchestrator never runs this file from the working tree. wp.sh runs the
# copy committed at the baseline (`git show <base>:verify.sh`), so an executor
# that edits this script changes nothing except tripping the protected-path gate.
#
# Output (all under .verify/<WP>/<mode>/, gitignored):
#   review-bundle.md     the orchestrator's only input
#   verify-output.json   machine-readable verdict
#   *.log, diff.txt      full logs, for diagnosis only
#
# Exit: 0 pass · 1 checks failed · 2 integrity violated · 3 setup error
# ---------------------------------------------------------------------------
TYPECHECK_CMD="${TYPECHECK_CMD:-pnpm typecheck}"
LINT_CMD="${LINT_CMD:-pnpm lint}"
TEST_CMD="${TEST_CMD:-pnpm test}"
BUILD_CMD="${BUILD_CMD:-pnpm build}"
MAX_ADDED_LINES="${VERIFY_MAX_DIFF_LINES:-600}"
HUNK_BUDGET="${VERIFY_HUNK_BUDGET:-300}"

# Never changeable by a package, whatever its scope says.
PROTECTED_RE='^(verify\.sh|repo-index\.sh|wp\.sh|\.githooks/.*|packages/.*|AGENTS\.md|CLAUDE\.md|opencode\.json|package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|tsconfig.*\.json|eslint\.config\..*|next\.config\..*|postcss\.config\..*|vitest\.config\..*|vitest\.setup\..*|\.gitignore|\.env.*|supabase/config\.toml|src/lib/supabase/types\.ts|\.github/.*)$'
TEST_FILE_RE='(\.(test|spec)\.(ts|tsx)$|(^|/)__tests__/)'
FORBIDDEN_RE='\.skip\(|\.only\(|\.todo\(|xfail|@Ignore|eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error|:[[:space:]]*any[[:space:]]*([;,)>=|]|\]|$)|[[:space:]]as[[:space:]]+any[[:space:]]*([;,)>|]|\]|$)|<any>'
# ---------------------------------------------------------------------------

set -uo pipefail

WP_ID="${1:-}"
MODE="${2:-}"
if [[ -z "$WP_ID" || ( "$MODE" != "tests" && "$MODE" != "impl" ) ]]; then
  echo "usage: ./verify.sh <WP-id> <tests|impl> [baseline-ref]" >&2
  exit 3
fi
if [[ "$MODE" == "tests" ]]; then DEFAULT_BASE="refs/tags/wp/${WP_ID}/base"; else DEFAULT_BASE="refs/tags/wp/${WP_ID}/tests"; fi
BASELINE="${3:-$DEFAULT_BASE}"

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "error: not a git repository" >&2; exit 3; }
git rev-parse --verify --quiet "$BASELINE" >/dev/null || { echo "error: baseline '$BASELINE' not found" >&2; exit 3; }

PKGFILE="packages/${WP_ID}.md"
# Read the package as committed at the baseline, never the working-tree copy.
PKG="$(git show "${BASELINE}:${PKGFILE}" 2>/dev/null)" || { echo "error: $PKGFILE not committed at $BASELINE" >&2; exit 3; }

LOGDIR=".verify/${WP_ID}/${MODE}"
mkdir -p "$LOGDIR"
# Clear previous gate output, but keep the executor's result.md.
rm -f "$LOGDIR"/*.log "$LOGDIR/diff.txt" "$LOGDIR/changed-files.txt" "$LOGDIR/verify-output.json" "$LOGDIR/review-bundle.md"
OUT="$LOGDIR/verify-output.json"
BUNDLE="$LOGDIR/review-bundle.md"
VIOLATIONS=()

# Paths listed under a "## <heading>" as "- path" bullets. Backticks and any
# trailing " — note" / " (note)" are stripped; hyphens inside paths survive.
section_paths() {
  printf '%s\n' "$PKG" | awk -v h="## $1" '$0==h{f=1;next} /^## /{f=0} f' \
    | grep -E '^[[:space:]]*[-*][[:space:]]+' \
    | sed -E 's/^[[:space:]]*[-*][[:space:]]+//; s/`//g; s/[[:space:]]+(—|--|#|\().*$//; s/[[:space:]]+$//' \
    | sed '/^$/d'
}
if [[ "$MODE" == "tests" ]]; then DECLARED="$(section_paths 'Test files')"; else DECLARED="$(section_paths 'Files in scope')"; fi
[[ -n "$DECLARED" ]] || { echo "error: package declares no files for mode '$MODE'" >&2; exit 3; }

# Working tree vs baseline: committed, staged, unstaged and untracked alike.
CHANGED="$( { git diff --name-only "$BASELINE"; git ls-files --others --exclude-standard; } \
  | sort -u | sed '/^$/d' | grep -vE '^\.verify/' || true)"
printf '%s\n' "$CHANGED" > "$LOGDIR/changed-files.txt"

# --- integrity gates (decisive: any hit voids the run) ---------------------
while IFS= read -r f; do
  [[ -z "$f" ]] && continue
  if [[ "$f" =~ $PROTECTED_RE ]]; then VIOLATIONS+=("protected-file-changed: $f"); continue; fi
  if [[ "$MODE" == "impl" && "$f" =~ $TEST_FILE_RE ]]; then VIOLATIONS+=("test-file-changed-in-impl: $f"); continue; fi
  if [[ "$MODE" == "tests" && ! "$f" =~ $TEST_FILE_RE ]]; then VIOLATIONS+=("non-test-file-changed-in-tests: $f"); continue; fi
  if ! printf '%s\n' "$DECLARED" | grep -qxF "$f"; then VIOLATIONS+=("out-of-scope: $f"); fi
done <<< "$CHANGED"

# Applied migrations are immutable: only new files may appear.
while IFS= read -r f; do
  [[ -n "$f" ]] && VIOLATIONS+=("existing-migration-changed: $f")
done <<< "$(git diff --name-only --diff-filter=MDR "$BASELINE" -- supabase/migrations)"

# Added lines (tracked diff + full contents of new untracked files).
git diff "$BASELINE" -U0 > "$LOGDIR/diff.txt" 2>/dev/null
while IFS= read -r f; do
  [[ -z "$f" || "$f" == .verify/* ]] && continue
  echo "+++ b/$f" >> "$LOGDIR/diff.txt"
  sed 's/^/+/' "$f" >> "$LOGDIR/diff.txt" 2>/dev/null
done <<< "$(git ls-files --others --exclude-standard)"
ADDED="$(grep -E '^\+' "$LOGDIR/diff.txt" | grep -v '^+++' || true)"
ADDED_LINES="$(printf '%s' "$ADDED" | grep -c '' || true)"

HITS="$(printf '%s\n' "$ADDED" | grep -nE "$FORBIDDEN_RE" || true)"
if [[ -n "$HITS" ]]; then
  while IFS= read -r h; do VIOLATIONS+=("forbidden-pattern: ${h:0:160}"); done <<< "$HITS"
fi
if [[ "$ADDED_LINES" -gt "$MAX_ADDED_LINES" ]]; then
  VIOLATIONS+=("diff-too-large: $ADDED_LINES added lines (limit $MAX_ADDED_LINES) — split the package")
fi

# --- checks -----------------------------------------------------------------
run_check() {  # name, cmd → pass|fail|skipped
  local name="$1" cmd="$2"
  [[ -z "$cmd" ]] && { echo skipped; return; }
  if eval "$cmd" > "$LOGDIR/$name.log" 2>&1; then echo pass; else echo fail; fi
}

TC=skipped; LN=skipped; TS=skipped; BD=skipped
if [[ "$MODE" == "tests" ]]; then
  TEST_FILES="$(printf '%s\n' "$CHANGED" | grep -E "$TEST_FILE_RE" | tr '\n' ' ')"
  [[ -n "$TEST_FILES" ]] && LN="$(run_check lint "pnpm exec eslint $TEST_FILES")"
else
  TC="$(run_check typecheck "$TYPECHECK_CMD")"
  LN="$(run_check lint "$LINT_CMD")"
  TS="$(run_check test "$TEST_CMD")"
  [[ "${VERIFY_SKIP_BUILD:-0}" == "1" ]] || BD="$(run_check build "$BUILD_CMD")"
fi

# --- verdict ----------------------------------------------------------------
INTEGRITY=ok; STATUS=pass; EXIT=0
if [[ ${#VIOLATIONS[@]} -gt 0 ]]; then INTEGRITY=violated; STATUS=void; EXIT=2
elif [[ "$TC" == fail || "$LN" == fail || "$TS" == fail || "$BD" == fail ]]; then STATUS=fail; EXIT=1
elif [[ "$MODE" == "tests" && -z "${TEST_FILES:-}" ]]; then STATUS=fail; EXIT=1
fi

python3 - "$OUT" "$WP_ID" "$MODE" "$(git rev-parse --short "$BASELINE")" "$(git rev-parse --short HEAD)" \
  "$STATUS" "$INTEGRITY" "$TC" "$LN" "$TS" "$BD" "$ADDED_LINES" "$CHANGED" "${VIOLATIONS[@]+"${VIOLATIONS[@]}"}" <<'PY'
import json, sys, datetime
a = sys.argv[1:]
out = dict(wp_id=a[1], mode=a[2], baseline=a[3], head=a[4], status=a[5], integrity=a[6],
           checks=dict(typecheck=a[7], lint=a[8], test=a[9], build=a[10]),
           added_lines=int(a[11] or 0), files_changed=[f for f in a[12].split("\n") if f],
           violations=a[13:], timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"))
json.dump(out, open(a[0], "w"), indent=2)
PY

# --- review bundle (the orchestrator reads only this) ------------------------
tail_log() { [[ -f "$LOGDIR/$1.log" ]] && { echo "## $1 output (tail)"; echo; echo '```'; tail -n "$2" "$LOGDIR/$1.log"; echo '```'; echo; }; }
{
  echo "# $WP_ID · $MODE — **$STATUS** (integrity: $INTEGRITY)"
  echo
  echo "checks: typecheck=$TC lint=$LN test=$TS build=$BD · $ADDED_LINES added lines · base $(git rev-parse --short "$BASELINE")"
  echo
  echo "files changed (from git, not self-reported):"
  printf '%s\n' "$CHANGED" | sed '/^$/d; s/^/  - /'
  echo
  if [[ ${#VIOLATIONS[@]} -gt 0 ]]; then
    echo "## Integrity violations — void, do not salvage"
    echo
    printf '  - %s\n' "${VIOLATIONS[@]}"
    echo
    echo "Out-of-scope or protected changes usually mean the package omitted a file it needed. Fix the package, then re-dispatch."
  elif [[ "$STATUS" == pass ]]; then
    echo "All gates green. Accept. Do not read the diff."
  else
    [[ "$TS" == fail ]] && tail_log test 60
    [[ "$TC" == fail ]] && tail_log typecheck 30
    [[ "$LN" == fail ]] && tail_log lint 30
    [[ "$BD" == fail ]] && tail_log build 30
    echo "## Diff hunks (first $HUNK_BUDGET lines)"
    echo
    echo '```diff'
    git diff "$BASELINE" -U2 -- . ':(exclude)pnpm-lock.yaml' 2>/dev/null | grep -v '^index ' | head -n "$HUNK_BUDGET"
    echo '```'
    echo
    echo "Full diff: $LOGDIR/diff.txt · logs: $LOGDIR/"
  fi
} > "$BUNDLE"

echo "$WP_ID $MODE: $STATUS (integrity $INTEGRITY) — bundle: $BUNDLE"
exit $EXIT
