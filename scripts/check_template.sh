#!/usr/bin/env bash
# テンプレートの検査。試しにアプリを生成し、取り残し検索と make setup / lint / test を行う。
#   使い方: ./scripts/check_template.sh
# テンプレート専用（アプリには配られない）。生成物は一時フォルダに置き、終わったら消す。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NAME="check-app"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
APP="$WORK/$NAME"

# 作業ツリーのまま検査するため、履歴（版のタグ）ごと複製し、複製側で作業ツリーの内容に置き換えてコミットし、そこから生成する
SRC="$WORK/src"
git clone -q "$ROOT" "$SRC"
PREV="$(git -C "$SRC" describe --tags --abbrev=0 2>/dev/null || true)"   # 更新の検査に使う直前の版
# 複製側の追跡ファイルを消す（必ず複製側で実行する。ここを間違えると本物のリポジトリを消す）
(cd "$SRC" && git ls-files -z | xargs -0 -r rm -f)
(cd "$ROOT" && git ls-files --cached --others --exclude-standard -z | xargs -0 -I{} cp --parents {} "$SRC")
git -C "$SRC" add -A
git -C "$SRC" -c user.name=check -c user.email=check@example.com commit -q --allow-empty -m check
git -C "$SRC" tag v999.0.0

echo "== 生成"
uvx copier copy --defaults --data app_name="$NAME" --vcs-ref v999.0.0 "$SRC" "$APP"
git -C "$APP" init -q

echo "== 配ってはいけないものが無いか・配るべきものがあるか"
for p in scripts; do
  [[ -e "$APP/$p" ]] && { echo "NG: $p が配られている"; exit 1; }
done
if ls "$APP"/.steering/2* "$APP"/ideas/2* >/dev/null 2>&1; then
  echo "NG: テンプレート自身の記録が配られている"; exit 1
fi
# テンプレート自身用の素の devcontainer.json は配らない。アプリ用が Linux 用で、PowerShell が残っていないこと
[[ -f "$APP/.devcontainer/devcontainer.json" ]] || { echo "NG: アプリ用 devcontainer.json が無い"; exit 1; }
if grep -q '"name": "app-template"' "$APP/.devcontainer/devcontainer.json" \
   || grep -qi 'powershell' "$APP/.devcontainer/devcontainer.json" \
   || ! grep -q 'mkdir -p' "$APP/.devcontainer/devcontainer.json"; then
  echo "NG: アプリの devcontainer.json がテンプレート用のものか、PowerShell 前提のまま"; exit 1
fi
for f in .copier-answers.yml CLAUDE.md README.md .steering/history.md .claude/rules/working-rules.md \
         .claude/TEMPLATE_CHANGELOG.md .github/workflows/ci.yml \
         .claude/skills/requirements/SKILL.md .claude/rules/cloud-deploy.md .claude/skills/deploy-aws/SKILL.md; do
  [[ -f "$APP/$f" ]] || { echo "NG: $f が無い"; exit 1; }
done
# コミット前の秘密検査: フックと gitleaks を入れるスクリプトが実行できる形で配られ、コンテナ作成時に gitleaks を入れること
for f in .githooks/pre-commit .devcontainer/install-gitleaks.sh; do
  [[ -x "$APP/$f" ]] || { echo "NG: $f が無いか、実行できない"; exit 1; }
done
grep -q 'install-gitleaks.sh' "$APP/.devcontainer/devcontainer.json" \
  || { echo "NG: devcontainer.json が gitleaks を入れていない"; exit 1; }
# テンプレート自身の CI は配らない
[[ -e "$APP/.github/workflows/template-check.yml" ]] && { echo "NG: template-check.yml が配られている"; exit 1; }
# 生成直後に配られたファイルの一覧（更新の検査で「直前の版から消えたファイル」を出すのに使う）
(cd "$APP" && find . -type f -not -path './.git/*' | sed 's|^\./||' | sort) > "$WORK/files-new.txt"

# docs/requirements.md の空の雛形は配らない（/requirements がアプリ側で作る）
[[ -e "$APP/docs/requirements.md" ]] && { echo "NG: docs/requirements.md が配られている"; exit 1; }
# cloud-deploy.md は配備関連のファイルを触るときだけ読み込まれる（先頭の frontmatter に paths がある）
[[ "$(head -n 1 "$APP/.claude/rules/cloud-deploy.md")" == "---" ]] && grep -q '^paths:' "$APP/.claude/rules/cloud-deploy.md" \
  || { echo "NG: cloud-deploy.md の先頭に paths の指定が無い"; exit 1; }
# 配備用のファイルは配らない（/deploy-aws がアプリ側で作る）
for p in infra app.mk; do
  [[ -e "$APP/$p" ]] && { echo "NG: 配備用の $p が配られている"; exit 1; }
done
if ls "$APP"/.github/workflows/deploy* >/dev/null 2>&1; then
  echo "NG: 配備用のワークフロー（deploy*）が配られている"; exit 1
fi
# /deploy-aws は人が打ったときだけ動く（先頭の frontmatter に disable-model-invocation: true がある）
SKILL_DEPLOY="$APP/.claude/skills/deploy-aws/SKILL.md"
awk 'NR == 1 && $0 != "---" { exit 1 }
     NR > 1 && $0 == "---" { closed = 1; exit }
     /^disable-model-invocation: true$/ { found = 1 }
     END { exit (closed && found) ? 0 : 1 }' \
  "$SKILL_DEPLOY" || { echo "NG: deploy-aws の frontmatter に disable-model-invocation: true が無い"; exit 1; }
# 手順のガード（ルールの参照、Secret 方針、予算アラート、OIDC、月額の見積もり、破棄手順、settings.json を書き換えない）が書かれている
for w in 'cloud-deploy.md' 'Secret 方針（必須。了承まで先へ進まない）' '予算アラートを最初に作る' 'OIDC' '月額の見積もり' \
         'make destroy' '常時課金' '長期のアクセスキー' '`.claude/settings.json` を書き換えること'; do
  grep -qF -- "$w" "$SKILL_DEPLOY" || { echo "NG: deploy-aws に「$w」が無い"; exit 1; }
done

echo "== make job（ワークフロー型の処理の入口）"
make -s --no-print-directory -C "$APP" help | grep -qE '^job'$'\t' || { echo "NG: make help に job が出ない"; exit 1; }
if OUT="$(make -s --no-print-directory -C "$APP" job NAME=no-such-job 2>&1)"; then
  echo "NG: 存在しないジョブで make job が成功した"; exit 1
fi
grep -qF 'backend/app/jobs/no-such-job.py' <<<"$OUT" || { echo "NG: 存在しないジョブのエラーが分かりにくい: $OUT"; exit 1; }
if OUT="$(make -s --no-print-directory -C "$APP" job 2>&1)"; then
  echo "NG: NAME なしで make job が成功した"; exit 1
fi
grep -qF 'NAME を指定' <<<"$OUT" || { echo "NG: NAME なしのエラーが分かりにくい: $OUT"; exit 1; }

echo "== CI の設定（ci.yml）"
CI="$APP/.github/workflows/ci.yml"
if grep -nE '\{%-? *(raw|endraw)' "$CI"; then
  echo "NG: ci.yml に {% raw %} が残っている"; exit 1
fi
uv run --no-project -q --with pyyaml==6.0.3 python -c \
  'import sys, yaml; d = yaml.safe_load(open(sys.argv[1])); assert isinstance(d, dict) and d.get("jobs"), "jobs が無い"' "$CI" \
  || { echo "NG: ci.yml が YAML として読めない"; exit 1; }
# GitHub Actions の書き方の検査（actionlint。PyPI の actionlint-py で入れる）
uvx --from actionlint-py==1.7.12.25 actionlint "$CI" "$ROOT/.github/workflows/template-check.yml"

echo "== 変更履歴（.claude/TEMPLATE_CHANGELOG.md）の書式"
CHANGELOG="$APP/.claude/TEMPLATE_CHANGELOG.md"
# 一番上の版の節の「消したファイル」の部分を取り出す
DELETED_SECTION="$(awk '
  /^## /  { n++; next }
  n == 1 && /^### 消したファイル/ { inside = 1; next }
  n == 1 && /^### / { inside = 0 }
  n == 1 && inside { print }
' "$CHANGELOG")"
[[ -n "$DELETED_SECTION" ]] || { echo "NG: 変更履歴の一番上の版に「### 消したファイル」の中身が無い"; exit 1; }

echo "== setup / lint / test"
make -C "$APP" setup
make -C "$APP" lint
make -C "$APP" test
# make job で app/jobs/<名前>.py の run() が動くこと（検査用のジョブを置いて動かし、消す）
mkdir -p "$APP/backend/app/jobs"
printf 'def run() -> None:\n    print("job-ok")\n\n\nif __name__ == "__main__":\n    run()\n' > "$APP/backend/app/jobs/check_job.py"
[[ "$(make -s --no-print-directory -C "$APP" job NAME=check_job)" == "job-ok" ]] || { echo "NG: make job でジョブが動かない"; exit 1; }
rm -rf "$APP/backend/app/jobs"

echo "== コミット前の秘密検査（pre-commit フック）"
[[ "$(git -C "$APP" config core.hooksPath)" == ".githooks" ]] || { echo "NG: make setup がフックを有効にしていない"; exit 1; }
gitc() { git -C "$APP" -c user.name=check -c user.email=check@example.com "$@"; }
# gitleaks が無いときは、黙って通さずに止まること（この環境に gitleaks が既にあれば確かめられないので省略）
if command -v gitleaks >/dev/null 2>&1; then
  echo "（gitleaks がこの環境に既にあるため、gitleaks が無いときの検査は省略）"
else
  gitc add -A
  if OUT="$(gitc commit -qm no-gitleaks 2>&1)"; then echo "NG: gitleaks が無いのにコミットが通った"; exit 1; fi
  grep -qF 'gitleaks が無い' <<<"$OUT" || { echo "NG: gitleaks が無いときのメッセージが分かりにくい: $OUT"; exit 1; }
fi
# 配られるスクリプトで gitleaks を一時フォルダに入れる（版とハッシュの照合も確かめる）
"$APP/.devcontainer/install-gitleaks.sh" "$WORK/bin"
export PATH="$WORK/bin:$PATH"
# 秘密のないコミット（生成したアプリの全ファイル）は通ること（テンプレートの中身が誤検知されないことも兼ねる）
gitc add -A
gitc commit -qm initial || { echo "NG: 秘密のないコミットがフックで止まった"; exit 1; }
# 偽の秘密（AWS のアクセスキーの形の乱数。本物ではない）は止まること。値はその場で作り、生成したアプリの中にだけ置く
B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
FAKE_KEY="AKIA"
for _ in {1..16}; do FAKE_KEY+="${B32:RANDOM%32:1}"; done
printf 'aws_access_key_id = %s\n' "$FAKE_KEY" > "$APP/fake-secret.txt"
gitc add fake-secret.txt
if OUT="$(gitc commit -qm fake-secret 2>&1)"; then echo "NG: 偽の秘密のコミットがフックで止まらなかった"; exit 1; fi
grep -qF 'aws-access-token' <<<"$OUT" || { echo "NG: 偽の秘密で止まったが、理由が gitleaks の検出ではない: $OUT"; exit 1; }
grep -qF "$FAKE_KEY" <<<"$OUT" && { echo "NG: フックの出力に秘密の値がそのまま出ている"; exit 1; }
gitc rm -q --cached fake-secret.txt
rm -f "$APP/fake-secret.txt"
unset FAKE_KEY

# 更新の検査。$1 の版で作ったアプリを、作業ツリー（v999.0.0）へ更新して確かめる
check_update() {
  local from="$1" old="$WORK/old-app-$1" deleted removed missing f
  echo "== 更新の検査（$from → 作業ツリー）"
  uvx copier copy --defaults --data app_name="$NAME" --vcs-ref "$from" "$SRC" "$old"
  git -C "$old" init -q

  # その版から消えたファイル（更新でアプリからも消える）が、変更履歴のその版より新しい節の「消したファイル」にすべて書かれているか
  deleted="$(awk -v from="## $from" '
    $0 == from { exit }
    /^## /  { inside = 0; next }
    /^### 消したファイル/ { inside = 1; next }
    /^### / { inside = 0 }
    inside { print }
  ' "$CHANGELOG")"
  (cd "$old" && find . -type f -not -path './.git/*' | sed 's|^\./||' | sort) > "$WORK/files-old.txt"
  removed="$(comm -23 "$WORK/files-old.txt" "$WORK/files-new.txt")"
  if [[ -z "$removed" ]]; then
    if [[ "$from" == "$PREV" ]]; then
      grep -qE '^- なし' <<<"$DELETED_SECTION" \
        || { echo "NG: $from から消えたファイルは無いが、変更履歴の「消したファイル」に「なし」が無い"; exit 1; }
    fi
  else
    missing=0
    while IFS= read -r f; do
      grep -qF "\`$f\`" <<<"$deleted" || { echo "NG: $from から消えたファイル $f が変更履歴に書かれていない"; missing=1; }
    done <<<"$removed"
    [[ $missing -eq 0 ]] || exit 1
  fi

  # アプリが自分で足したファイル（テンプレートに無い場所）は、更新しても残ること
  printf 'app-mk-check: ## 検査用\n\t@echo app-mk-ok\n' > "$old/app.mk"
  mkdir -p "$old/infra"
  echo "dummy" > "$old/infra/x"
  git -C "$old" add -A
  git -C "$old" -c user.name=check -c user.email=check@example.com commit -qm old
  (cd "$old" && uvx copier update --defaults --vcs-ref v999.0.0)
  if grep -rlI -E '^<<<<<<< ' "$old" --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.venv \
       || find "$old" -name '*.rej' -not -path '*/node_modules/*' | grep .; then
    echo "NG: 更新で衝突が残っている"; exit 1
  fi
  for f in app.mk infra/x; do
    [[ -f "$old/$f" ]] || { echo "NG: アプリが足した $f が更新で消えた"; exit 1; }
  done
  for f in .githooks/pre-commit .devcontainer/install-gitleaks.sh; do
    [[ -x "$old/$f" ]] || { echo "NG: 更新後の $f が無いか、実行できない"; exit 1; }
  done
  [[ "$(make -s --no-print-directory -C "$old" app-mk-check)" == "app-mk-ok" ]] \
    || { echo "NG: Makefile が app.mk を読み込んでいない"; exit 1; }
  make -C "$old" lock
  make -C "$old" setup
  make -C "$old" lint
  make -C "$old" test
  rm -rf "$old"
}

# 直前の版に加え、過去の版からの更新も確かめる（最大 2 つ。理由は .steering/20261114-hardening-v0-5-1/design.md）
#   OLDEST: 更新の対象とする最古の版（WSL 前提・new-app で作るようになった v0.3.0）
#   直前の版の 1 つ前: 1 版飛ばしの更新
OLDEST="v0.3.0"
if [[ -n "$PREV" ]]; then
  PREV2="$(git -C "$SRC" tag -l 'v*' --sort=-v:refname | awk -v prev="$PREV" 'found { print; exit } $0 == prev { found = 1 }')"
  FROMS=("$PREV")
  for v in "$PREV2" "$OLDEST"; do
    [[ -n "$v" ]] || continue
    git -C "$SRC" rev-parse -q --verify "refs/tags/$v" >/dev/null || { echo "NG: 検査対象の版 $v のタグが無い"; exit 1; }
    [[ " ${FROMS[*]} " == *" $v "* ]] || FROMS+=("$v")
  done
  for v in "${FROMS[@]}"; do
    check_update "$v"
  done
else
  echo "== 更新の検査: 直前の版のタグが無いので省略"
fi

echo "== 名前の取り残し検索（app-template）"
if grep -rlI "app-template" "$APP" --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.venv \
     --exclude-dir=dist --exclude-dir=.mypy_cache --exclude-dir=.ruff_cache --exclude-dir=.pytest_cache; then
  echo "NG: 上のファイルに app-template が残っている"; exit 1
fi
echo "OK: テンプレートの検査に成功"
