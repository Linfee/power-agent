#!/usr/bin/env bash
set -euo pipefail

script_dir=$(cd "$(dirname "$0")" && pwd -P)
log_sh="$script_dir/log.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# 1. Wrong arg count must fail cleanly.
if "$log_sh" "$tmp/bad.tsv" only three args 2>/dev/null; then
  echo "expected non-zero exit for wrong arg count" >&2
  exit 1
fi

# 2. Creates parent directory, header once, UTC timestamp, collapses whitespace,
#    and neutralizes formula prefixes even after leading spaces/tabs/newlines.
logfile="$tmp/nested/decisions.tsv"
"$log_sh" "$logfile" "phase1" "=SUM(A1)" $'line1\nline2\ttab' "sha:123" "ok"
"$log_sh" "$logfile" "phase2" $'\t=HYPERLINK("x")' $'  +cmd' $'\n-1' " @mention"

lines=$(wc -l < "$logfile" | tr -d ' ')
[[ "$lines" -eq 3 ]] || { echo "expected 3 lines (header + 2 rows), got $lines" >&2; exit 1; }

header=$(sed -n '1p' "$logfile")
[[ "$header" == $'ts\tphase\tdecision\twhy\tevidence\tresult' ]] || {
  echo "unexpected header: $header" >&2
  exit 1
}

row1=$(sed -n '2p' "$logfile")
row2=$(sed -n '3p' "$logfile")

# Exact 6 tab-separated columns and ISO8601 UTC timestamp.
for row in "$row1" "$row2"; do
  cols=$(printf '%s' "$row" | awk -F'\t' '{ print NF }')
  [[ "$cols" -eq 6 ]] || { echo "expected 6 columns, got $cols in: $row" >&2; exit 1; }
  ts=$(printf '%s' "$row" | cut -f1)
  [[ "$ts" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$ ]] || {
    echo "invalid UTC timestamp: $ts" >&2
    exit 1
  }
done

[[ "$(printf '%s' "$row1" | cut -f3)" == "'=SUM(A1)" ]] || { echo "row1 formula not escaped" >&2; exit 1; }
[[ "$(printf '%s' "$row1" | cut -f4)" == "line1 line2 tab" ]] || { echo "row1 whitespace not collapsed" >&2; exit 1; }
[[ "$(printf '%s' "$row1" | cut -f6)" == "ok" ]] || { echo "safe cell unexpectedly modified" >&2; exit 1; }

[[ "$(printf '%s' "$row2" | cut -f3)" == "' =HYPERLINK(\"x\")" ]] || { echo "leading-tab formula not escaped" >&2; exit 1; }
[[ "$(printf '%s' "$row2" | cut -f4)" == "'  +cmd" ]] || { echo "leading-space + not escaped" >&2; exit 1; }
[[ "$(printf '%s' "$row2" | cut -f5)" == "' -1" ]] || { echo "leading-newline - not escaped" >&2; exit 1; }
[[ "$(printf '%s' "$row2" | cut -f6)" == "' @mention" ]] || { echo "leading-space @ not escaped" >&2; exit 1; }

echo "log.sh tests passed"
