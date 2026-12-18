#!/usr/bin/env bash
set -euo pipefail

script_dir=$(cd "$(dirname "$0")" && pwd -P)
audit="$script_dir/worktree-audit.sh"
tmp=$(mktemp -d)
tmp=$(cd "$tmp" && pwd -P)
trap 'rm -rf "$tmp"' EXIT

# Help output works outside a git repo.
"$audit" --help | grep -q "Usage: worktree-audit.sh"

repo="$tmp/repo"
git init -q -b main "$repo"
git -C "$repo" config user.name Test
git -C "$repo" config user.email test@example.com
printf 'base\n' > "$repo/file.txt"
git -C "$repo" add file.txt
git -C "$repo" commit -qm "init"

# 1. Clean merged worktree -> safe
wt_safe="$tmp/wt-1"
git -C "$repo" worktree add -q -b feat/merged "$wt_safe" main

# 2. Tracked uncommitted edit -> hold-wip
wt_wip="$tmp/wt-wip"
git -C "$repo" worktree add -q -b feat/wip "$wt_wip" main
printf 'dirty\n' >> "$wt_wip/file.txt"

# 3. Untracked scratch + unmerged commit -> review (not hold-wip)
wt_review="$tmp/wt-10"
git -C "$repo" worktree add -q -b feat/unmerged "$wt_review" main
printf 'commit\n' > "$wt_review/new.txt"
git -C "$repo" -C "$wt_review" add new.txt
git -C "$wt_review" commit -qm "unmerged"
printf 'scratch\n' > "$wt_review/tmp.txt"

# 4. Transcript referencing wt-10/ must NOT match wt-1
transcripts="$tmp/transcripts"
mkdir -p "$transcripts"
printf '{"cwd":"%s/"}\n' "$wt_review" > "$transcripts/session.jsonl"

out=$("$audit" -b main -t "$transcripts" "$repo")

printf '%s\n' "$out" | grep -q "^# base: main$"
printf '%s\n' "$out" | grep -Eq $'YES\tclean\tno-remote\t-\t-\tsafe\t'"$wt_safe$"
printf '%s\n' "$out" | grep -Eq $'YES\twip:1\tno-remote\t-\t-\thold-wip\t'"$wt_wip$"
printf '%s\n' "$out" | grep -Eq $'no\tscratch:1\tno-remote\t-\t[0-9]{4}-[0-9]{2}-[0-9]{2}\tverify-recent-chat\t'"$wt_review$"

echo "worktree-audit tests passed"
