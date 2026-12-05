#!/usr/bin/env bash
# Verify that every commit in the Buddy batch is green on its own.
#
# The point of separate commits is that each one can be reviewed - and
# each one has to stand on its own. A commit that only passes once a
# later commit lands is not a commit anybody can review.
#
# Usage:  ./verify-each-commit.sh <sha> [<sha> ...]

set -u
REPO=$(cd "$(dirname "$0")" && pwd)
WT="${TMPDIR:-/tmp}/buddy-verify-wt"
NODE_PATH="$REPO/node_modules"
export NODE_PATH

rm -rf "$WT"
mkdir -p "$WT"

overall=0
for sha in "$@"; do
  msg=$(git -C "$REPO" log -1 --format=%s "$sha")
  dir="$WT/$sha"
  echo ""
  echo "================================================================"
  echo "  $sha  $msg"
  echo "================================================================"
  git -C "$REPO" worktree add -q --detach "$dir" "$sha" || { echo "  worktree failed"; overall=1; continue; }

  # themes/PaperMod is a git submodule. A fresh worktree gets an empty
  # themes/PaperMod directory, so Hugo silently builds a small fraction
  # of the site -- no section pages, no taxonomy pages, no post list
  # pages. Every check that ran over that wreckage would have passed for
  # the wrong reason. This is the bug that made a green build mean
  # nothing.
  (cd "$dir" && git submodule update --init --recursive --quiet) >/dev/null 2>&1
  if [ ! -f "$dir/themes/PaperMod/layouts/baseof.html" ]; then
    echo "  FAIL  theme missing -- the build would not be the real site"
    fail=1
  fi

  fail=0
  # Run whichever suites exist at this commit.
  for suite in check-buddy-i18n test-buddy test-buddy-scam test-buddy-boot test-buddy-analytics; do
    if [ -f "$dir/scripts/$suite.js" ]; then
      out=$(cd "$dir" && node "scripts/$suite.js" 2>&1)
      rc=$?
      line=$(printf '%s' "$out" | grep -E "^=== Summary" | tail -1)
      if [ $rc -ne 0 ]; then
        echo "  FAIL  $suite  $line"
        printf '%s\n' "$out" | grep -E "^  ✗" | head -5 | sed 's/^/          /'
        fail=1
      else
        echo "  ok    $suite  $line"
      fi
    fi
  done

  # The browser suites need a real browser, so they are slower. Set
  # SKIP_BROWSER=1 to leave them out when you only want the fast pass
  # -- four commits of browser suites will not fit in one CI step.
  for suite in check-buddy-render test-buddy-offline test-buddy-notes; do
    [ "${SKIP_BROWSER:-0}" = "1" ] && continue
    if [ -f "$dir/scripts/$suite.js" ]; then
      out=$(cd "$dir" && node "scripts/$suite.js" 2>&1)
      rc=$?
      if [ $rc -ne 0 ]; then
        echo "  FAIL  $suite"
        printf '%s\n' "$out" | grep -iE "fail|error" | head -5 | sed 's/^/          /'
        fail=1
      else
        echo "  ok    $suite"
      fi
    fi
  done

  # Build the site and run the guards that watch what the build produces.
  # A commit that only passes once a later commit lands cannot be
  # reviewed on its own, and a sitemap that only becomes correct in the
  # final commit is exactly that.
  HUGO_BIN="${HUGO:-hugo}"
  if [ -f "$dir/hugo.toml" ] && command -v "$HUGO_BIN" >/dev/null 2>&1; then
    if (cd "$dir" && "$HUGO_BIN" --minify --buildFuture --environment production --cleanDestinationDir --gc --quiet) >/dev/null 2>&1; then
      echo "  ok    hugo build"
      for check in check-sitemap-coverage check-affiliate-links; do
        if [ -f "$dir/scripts/$check.py" ]; then
          if [ "$check" = "check-affiliate-links" ]; then
            out=$(cd "$dir" && python3 "scripts/$check.py" public 2>&1)
          else
            out=$(cd "$dir" && python3 "scripts/$check.py" 2>&1)
          fi
          rc=$?
          if [ $rc -ne 0 ]; then
            echo "  FAIL  $check"
            printf '%s
' "$out" | grep -E "FAIL|^     http" | head -6 | sed 's/^/          /'
            fail=1
          else
            echo "  ok    $check"
          fi
        fi
      done
    else
      echo "  FAIL  hugo build"
      fail=1
    fi
  fi

  if [ $fail -ne 0 ]; then overall=1; echo "  >>> $sha IS NOT GREEN"; else echo "  >>> $sha is green"; fi
  git -C "$REPO" worktree remove --force "$dir" 2>/dev/null
done

git -C "$REPO" worktree prune
echo ""
if [ $overall -eq 0 ]; then echo "Every commit in the batch is green on its own."; else echo "At least one commit is NOT green."; fi
exit $overall
