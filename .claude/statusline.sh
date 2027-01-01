#!/usr/bin/env bash
# Claude Code のステータスライン。標準入力のセッション情報（JSON）から1行を組み立てて出力する。
#   表示: モデル·思考の深さ │ フォルダ ブランチ(*=未コミットあり) │ ctx バー 使用率 │ 5h 利用上限の消費率 │ 経過時間 +追加行/-削除行
# 値がない項目は省く。JSON が壊れていても止まらず、出せる部分だけを出す。
set -u

input="$(cat)"

# 1回の jq で必要な値を取り出す（空の値でもずれないよう、区切りは空白ではなく \x1f）
IFS=$'\x1f' read -r model effort dir ctx five_hour dur_ms added removed < <(
  jq -r '[
    (.model.display_name // ""),
    (.effort.level // ""),
    (.workspace.current_dir // .cwd // ""),
    (.context_window.used_percentage // "" | tostring),
    (.rate_limits.five_hour.used_percentage // "" | tostring),
    (.cost.total_duration_ms // "" | tostring),
    (.cost.total_lines_added // "" | tostring),
    (.cost.total_lines_removed // "" | tostring)
  ] | join("\u001f")' <<<"$input" 2>/dev/null
) || true

reset=$'\033[0m'
dim=$'\033[2m'

# 使用率に応じた色: 50% 未満は緑、80% 未満は黄、それ以上は赤
color_for() {
  local p=$1
  if ((p < 50)); then printf '\033[32m'
  elif ((p < 80)); then printf '\033[33m'
  else printf '\033[31m'
  fi
}

# 小数を切り捨てて 0〜100 の整数にする。数値でなければ空を返す
to_pct() {
  local v=${1%%.*}
  [[ "$v" =~ ^[0-9]+$ ]] || return 0
  ((v > 100)) && v=100
  printf '%s' "$v"
}

parts=()

if [[ -n "${model:-}" ]]; then
  parts+=("${model}${effort:+·$effort}")
fi

if [[ -n "${dir:-}" ]]; then
  where="$(basename "$dir")"
  branch="$(git -C "$dir" --no-optional-locks branch --show-current 2>/dev/null)"
  if [[ -n "$branch" ]]; then
    if [[ -n "$(git -C "$dir" --no-optional-locks status --porcelain 2>/dev/null | head -1)" ]]; then
      branch+="*"
    fi
    where+=" $branch"
  fi
  parts+=("$where")
fi

ctx_pct="$(to_pct "${ctx:-}")"
if [[ -n "$ctx_pct" ]]; then
  filled=$(((ctx_pct + 5) / 10))
  bar=""
  for ((i = 0; i < 10; i++)); do
    if ((i < filled)); then bar+="▓"; else bar+="░"; fi
  done
  parts+=("ctx $(color_for "$ctx_pct")${bar} ${ctx_pct}%${reset}")
fi

five_pct="$(to_pct "${five_hour:-}")"
if [[ -n "$five_pct" ]]; then
  parts+=("5h $(color_for "$five_pct")${five_pct}%${reset}")
fi

# セッションの経過時間（60分未満は 42m、以上は 1h05m）。0 や値なしは省く
dur_s="${dur_ms%%.*}"
if [[ "$dur_s" =~ ^[0-9]+$ ]] && ((dur_s >= 60000)); then
  mins=$((dur_s / 60000))
  if ((mins >= 60)); then
    parts+=("$(printf '%dh%02dm' $((mins / 60)) $((mins % 60)))")
  else
    parts+=("${mins}m")
  fi
fi

# 変更行数（追加と削除がどちらも 0 や値なしなら省く）
added="${added%%.*}"; removed="${removed%%.*}"
if [[ "$added" =~ ^[0-9]+$ && "$removed" =~ ^[0-9]+$ ]] && ((added + removed > 0)); then
  parts+=("$(printf "\033[32m+%s\033[0m/\033[31m-%s\033[0m" "$added" "$removed")")
fi

sep=" ${dim}│${reset} "
out=""
for p in "${parts[@]}"; do
  out+="${out:+$sep}$p"
done
printf '%s\n' "$out"
