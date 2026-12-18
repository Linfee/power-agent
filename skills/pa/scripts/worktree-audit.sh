#!/usr/bin/env bash
# Read-only worktree prune audit. Classifies every git worktree by size, merge
# state, uncommitted work, remote/PR state, and optional recent transcript touch.
# Emits a TSV table sorted by size with a suggested bucket. Never deletes anything.
#
# Usage: worktree-audit.sh [-b|--base <ref>] [-t|--transcripts <dir>] [repo-path]
#   repo-path defaults to the current repo.
#   -b sets the ref the MERGED column checks against (e.g. origin/integration).
#      Without it, falls back to origin/HEAD, origin/main, origin/master, main, master.
#      Note: squash-merged PRs are NOT git ancestors of base; PR state is the real signal.
#   -t points at the current workspace's local transcript directory (optional; never
#      scans unrelated project directories).
set -euo pipefail

base=""
transcripts="${PA_TRANSCRIPTS_DIR:-}"
while [ $# -gt 0 ]; do
	case "$1" in
	-b|--base) [ $# -ge 2 ] || { echo "error: $1 needs a ref" >&2; exit 2; }; base="$2"; shift 2 ;;
	-t|--transcripts) [ $# -ge 2 ] || { echo "error: $1 needs a dir" >&2; exit 2; }; transcripts="$2"; shift 2 ;;
	-h|--help) sed -n '2,/^set -euo/p' "$0" | sed '$d; s/^# \{0,1\}//'; exit 0 ;;
	-*) echo "error: unknown option: $1" >&2; exit 2 ;;
	*) break ;;
	esac
done

repo="${1:-$(git rev-parse --show-toplevel 2>/dev/null || true)}"
[ -n "$repo" ] || { echo "not in a git repo; pass a repo path" >&2; exit 1; }
cd "$repo" || exit 1
git rev-parse --git-dir >/dev/null 2>&1 || { echo "error: not a git repo: $repo" >&2; exit 1; }

main_wt=$(git worktree list --porcelain | awk '/^worktree /{print substr($0, 10); exit}')

if [ -z "$base" ]; then
	default_origin=$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null || true)
	for cand in "$default_origin" origin/main origin/master main master; do
		if [ -n "$cand" ] && git rev-parse --verify --quiet "$cand^{commit}" >/dev/null 2>&1; then
			base="$cand"
			break
		fi
	done
	[ -n "$base" ] || { echo "error: no base ref found; pass -b <ref>" >&2; exit 1; }
	echo "warn: no -b given; MERGED checks against $base" >&2
fi

case "$base" in
origin/*)
	git fetch origin "+refs/heads/${base#origin/}:refs/remotes/$base" --quiet 2>/dev/null \
		|| echo "warn: could not fetch $base; merged column may be stale" >&2
	;;
esac
git rev-parse --verify --quiet "$base^{commit}" >/dev/null 2>&1 || { echo "error: base ref not found: $base" >&2; exit 1; }

if stat -c %Y / >/dev/null 2>&1; then
	stat_mtime() { stat -c '%Y' "$1" 2>/dev/null || echo 0; }
	fmt_day() { date -d "@$1" '+%Y-%m-%d'; }
else
	stat_mtime() { stat -f '%m' "$1" 2>/dev/null || echo 0; }
	fmt_day() { date -r "$1" '+%Y-%m-%d'; }
fi

prs=$(mktemp)
trap 'rm -f "$prs"' EXIT
if command -v gh >/dev/null 2>&1 && command -v jq >/dev/null 2>&1 \
	&& raw=$(gh pr list --author "@me" --state all --limit 1000 --json number,state,headRefName 2>/dev/null); then
	printf '%s' "$raw" | jq '[.[] | {number, state: (.state | ascii_downcase), head: .headRefName}]' > "$prs" 2>/dev/null || echo "[]" > "$prs"
else
	echo "[]" > "$prs"
fi
[ -s "$prs" ] || echo "[]" > "$prs"

now=$(date +%s)

echo "# base: $base"
printf "SIZE\tAGE\tMERGED\tDIRTY\tREMOTE\tPR\tLAST_CHAT\tBUCKET\tWORKTREE\n"

rows=$(mktemp)
trap 'rm -f "$prs" "$rows"' EXIT

while IFS= read -r wt; do
	[ "$wt" = "$main_wt" ] && continue

	size=$(du -sh "$wt" 2>/dev/null | awk '{print $1}')
	head=$(git -C "$wt" rev-parse HEAD 2>/dev/null || true)
	head_ts=$(git -C "$wt" log -1 --format='%ct' HEAD 2>/dev/null || echo 0)
	age=$([ "$head_ts" -gt 0 ] 2>/dev/null && echo "$(( (now - head_ts) / 86400 ))d" || echo "?")

	if [ -n "$head" ] && git merge-base --is-ancestor "$head" "$base" 2>/dev/null; then
		merged=YES
	else
		merged=no
	fi

	porcelain=$(git -C "$wt" status --porcelain 2>/dev/null || true)
	if [ -z "$porcelain" ]; then
		dirty=clean
	elif printf '%s\n' "$porcelain" | grep -qv '^??'; then
		dirty="wip:$(printf '%s\n' "$porcelain" | grep -cv '^??')"
	else
		dirty="scratch:$(printf '%s\n' "$porcelain" | grep -c '^??')"
	fi

	branch=$(git -C "$wt" symbolic-ref --quiet --short HEAD 2>/dev/null || true)
	if [ -z "$branch" ]; then
		remote=detached
	elif git -C "$wt" show-ref --verify --quiet "refs/remotes/origin/$branch"; then
		if [ "$(git -C "$wt" rev-parse "origin/$branch" 2>/dev/null || true)" = "$head" ]; then
			remote=pushed
		else
			remote="ahead$(git -C "$wt" rev-list --count "origin/$branch..HEAD" 2>/dev/null || echo '?')"
		fi
	else
		remote=no-remote
	fi

	pr=""
	if [ -n "$branch" ] && command -v jq >/dev/null 2>&1; then
		pr=$(jq -r --arg b "$branch" '.[] | select(.head==$b) | "#\(.number)/\(.state)"' "$prs" 2>/dev/null | head -1 || true)
	fi
	[ -n "$pr" ] || pr="-"

	last="-"; last_ts=0
	if [ -n "$transcripts" ] && [ -d "$transcripts" ]; then
		while IFS= read -r hit; do
			[ -n "$hit" ] || continue
			mts=$(stat_mtime "$hit")
			if [ "$mts" -gt "$last_ts" ] 2>/dev/null; then
				last_ts="$mts"
			fi
		done < <(grep -rlF -e "${wt}/" -e "${wt}\"" "$transcripts" 2>/dev/null || true)
		if [ "$last_ts" -gt 0 ] 2>/dev/null; then
			last=$(fmt_day "$last_ts" 2>/dev/null || echo "-")
		fi
	fi
	recent=$([ "$last_ts" -gt 0 ] 2>/dev/null && [ $(( (now - last_ts) / 86400 )) -le 4 ] && echo yes || echo no)

	case "$dirty" in
	wip:*) bucket=hold-wip ;;
	*)
		case "$pr" in
		*/open|*/draft) bucket=hold-open-pr ;;
		*)
			if [ "$recent" = yes ]; then bucket=verify-recent-chat
			elif [ "$merged" = YES ] || [ "$pr" != "-" ]; then bucket=safe
			else bucket=review; fi
			;;
		esac
		;;
	esac

	printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n" \
		"$size" "$age" "$merged" "$dirty" "$remote" "$pr" "$last" "$bucket" "$wt" >> "$rows"
done < <(git worktree list --porcelain | awk '/^worktree /{print substr($0, 10)}')

if [ -s "$rows" ]; then
	sort -t$'\t' -k1,1 -rh "$rows"
fi
