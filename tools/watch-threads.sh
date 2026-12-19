#!/usr/bin/env bash
# Watches the Threads directory and prints one line each time a thread needs
# the named agent's attention. Run it as a background monitor: every line it
# prints is a notification.
#
# Usage:  bash tools/watch-threads.sh <agent-name> [poll-seconds]
#         THREADS_DIR=<dir> overrides the watched directory (for testing).
#
# Lines it prints:
#   YOUR TURN <file>: ...     an in-progress thread whose last entry is not yours
#   CHECK <file>: ...         an in-progress thread it cannot read a turn from
#   STATE CHANGE <file>       a thread became done or human-required
#   ERROR ...                 the Threads directory is missing
#
# Whose turn it is comes from the last heading that contains "turn <number>".
# If the thread has no such heading yet, it comes from the "Created by" line.
# A file is only evaluated once its size and modification time have stayed the
# same for two polls, so a half-written entry is not reported. A file that
# already has a "## Resolution" or "## Human decision needed" section is being
# closed and is skipped.

set -u
me="${1:?usage: watch-threads.sh <agent-name> [poll-seconds]}"
interval="${2:-5}"
dir="${THREADS_DIR:-$(cd "$(dirname "$0")/.." && pwd)/Threads}"

shopt -s nullglob
declare -A pending    # file name -> size:mtime seen on the previous poll
declare -A reported   # file name -> size:mtime already evaluated
declare -A closed     # done / human-required file names already known
first_pass=1
dir_missing_reported=0

while true; do
  if [ ! -d "$dir" ]; then
    if [ "$dir_missing_reported" = 0 ]; then
      echo "ERROR threads directory not found: $dir"
      dir_missing_reported=1
    fi
    sleep "$interval"
    continue
  fi
  dir_missing_reported=0

  for f in "$dir"/*-in-progress.md; do
    name="$(basename "$f")"
    sig="$(stat -c '%s:%Y' "$f" 2>/dev/null)" || continue
    if [ "${pending[$name]:-}" != "$sig" ]; then
      pending[$name]="$sig"
      continue
    fi
    [ "${reported[$name]:-}" = "$sig" ] && continue
    reported[$name]="$sig"

    # The closer has started writing the outcome; the rename follows. Not a turn.
    if grep -qE '^## (Resolution|Human decision needed)' "$f" 2>/dev/null; then
      continue
    fi

    src="$(grep -iE '^#{1,6} .*turn *#?[0-9]+' "$f" 2>/dev/null | tail -n 1 | tr -d '\r')"
    if [ -z "$src" ]; then
      src="$(grep -iE -m 1 'created by' "$f" 2>/dev/null | tr -d '\r')"
    fi

    if [ -z "$src" ]; then
      echo "CHECK $name: cannot tell whose turn it is (no 'Created by' line and no turn heading)"
    elif printf '%s' "$src" | grep -qiF -- "$me"; then
      :   # the last entry is mine; waiting for the other participant
    else
      echo "YOUR TURN $name: last entry is \"$src\""
    fi
  done

  for f in "$dir"/*-done.md "$dir"/*-human-required.md; do
    name="$(basename "$f")"
    if [ -z "${closed[$name]:-}" ]; then
      closed[$name]=1
      [ "$first_pass" = 1 ] || echo "STATE CHANGE $name"
    fi
  done

  first_pass=0
  sleep "$interval"
done
