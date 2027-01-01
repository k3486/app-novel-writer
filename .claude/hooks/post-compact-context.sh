#!/usr/bin/env bash
# compact の直後に呼ばれ、標準出力が Claude の文脈に入る。
# 最新の .steering/*/tasklist.md の「次にやること」を渡す。無ければ何も出さず終了する（作業は止めない）。
set -u
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
latest="$(ls -d "$root"/.steering/2*/tasklist.md 2>/dev/null | sort | tail -1)"
[ -n "$latest" ] || exit 0
section="$(awk '/^## /{f=($0 ~ /^## 次にやること/)} f' "$latest" | head -40)"
[ -n "$section" ] || exit 0
printf '作業中の記録: %s\n%s\n' "${latest#"$root"/}" "$section"
exit 0
