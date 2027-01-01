#!/usr/bin/env bash
# 新しいアプリを作る（WSL 上で実行）。使い方: new-app <名前>   例: new-app ai-news-dashboard
#   GitHub に空の private リポジトリを作り、テンプレートからアプリを生成して最初のコミットを push し、VS Code で開く。
#   取得元を変えて試すとき: APP_TEMPLATE_SRC=<テンプレートのフォルダ> new-app <名前>
# テンプレート専用（アプリには配られない）。
set -euo pipefail

OWNER="k3486"
SRC="${APP_TEMPLATE_SRC:-gh:$OWNER/app-template}"
PROJECT_DIR="${PROJECT_DIR:-$HOME/dev/Project}"
NAME="${1:-}"

if [[ $# -ne 1 || -z "$NAME" ]]; then
  echo "使い方: new-app <名前>   （名前は小文字・数字・ハイフン。例 ai-news-dashboard）" >&2
  exit 2
fi
# copier.yml の app_name と同じ規則
if ! [[ "$NAME" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  echo "NG: 名前は小文字・数字・ハイフンで入力してください（例 ai-news-dashboard）" >&2
  exit 2
fi
APP="$PROJECT_DIR/$NAME"
if [[ -e "$APP" ]]; then
  echo "NG: $APP が既にあります。別の名前にするか、先に片付けてください" >&2
  exit 2
fi
for c in gh uvx git code; do
  command -v "$c" >/dev/null || { echo "NG: $c が見つかりません（README の「1回だけの準備」を確認）" >&2; exit 2; }
done

# GitHub は「メールアドレスを非公開にする」設定のとき、実際のアドレスのコミットの push を拒否する（GH007）。
# リポジトリを作る前に気づけるよう、非公開用（noreply）のアドレスか確認する
EMAIL="$(git config --global user.email || true)"
if [[ "$EMAIL" != *@users.noreply.github.com ]]; then
  echo "NG: git のメールアドレスが非公開用ではありません（現在: ${EMAIL:-未設定}）。push が GitHub に拒否されます。次を実行してからやり直してください:" >&2
  echo "  git config --global user.email \"\$(gh api user --jq .id)+$OWNER@users.noreply.github.com\"" >&2
  exit 2
fi
# CI の設定ファイル（.github/workflows/）を含む push には、gh のログインに workflow 権限が要る（無いと push が拒否される）。
# gh auth login で「git にも同じログインを使う」を選ぶと付くが、念のため確認する
SCOPES="$(gh api -i user 2>/dev/null | tr -d '\r' | grep -i '^x-oauth-scopes:' | sed 's/^[^:]*://; s/ //g' || true)"
if [[ ",$SCOPES," != *",workflow,"* ]]; then
  echo "NG: gh のログインに workflow 権限がありません（CI の設定ファイルを push できません）。次を実行してからやり直してください:" >&2
  echo "  gh auth refresh -h github.com -s workflow" >&2
  exit 2
fi
# GitHub に同じ名前があると作れない（前回の失敗や試験の残りなど）
if gh repo view "$OWNER/$NAME" >/dev/null 2>&1; then
  echo "NG: GitHub に $OWNER/$NAME が既にあります。別の名前にするか、不要なら消してください: gh repo delete $OWNER/$NAME --yes" >&2
  exit 2
fi

# 進み具合。失敗したとき、どこまで進んだか・どう戻すかを表示する
STEP="準備"
REPO_CREATED=0
on_error() {
  echo "" >&2
  echo "NG: 「$STEP」で失敗しました。進んだところと戻し方:" >&2
  if [[ $REPO_CREATED -eq 1 ]]; then
    echo "  - GitHub に空のリポジトリ $OWNER/$NAME を作成済み" >&2
    echo "    戻す: gh repo delete $OWNER/$NAME --yes   （削除権限が無いと言われたら: gh auth refresh -h github.com -s delete_repo）" >&2
  fi
  if [[ -e "$APP" ]]; then
    echo "  - $APP を作成済み" >&2
    echo "    戻す: rm -rf $APP" >&2
  fi
  [[ $REPO_CREATED -eq 0 && ! -e "$APP" ]] && echo "  - まだ何も作っていません。原因を直して、もう一度実行してください" >&2
  echo "  戻したあと、もう一度 new-app $NAME を実行できます" >&2
}
trap on_error ERR

STEP="GitHub にリポジトリを作る"
gh repo create "$OWNER/$NAME" --private
REPO_CREATED=1

STEP="テンプレートからアプリを生成する"
mkdir -p "$PROJECT_DIR"
uvx copier copy --defaults --data app_name="$NAME" "$SRC" "$APP"

STEP="git の初期化と最初のコミット"
git -C "$APP" init -q -b main
git -C "$APP" add -A
git -C "$APP" commit -q -m "chore: テンプレートからアプリを作成"

STEP="GitHub への push"
git -C "$APP" remote add origin "https://github.com/$OWNER/$NAME.git"
git -C "$APP" push -u origin main

# 依存パッケージの脆弱性の通知（Dependabot alerts）を有効にする。自動で更新 PR を作る機能は使わない（Actions の分数を使うため）。
# アプリはもう出来ているので、失敗しても止めずに、あとで打つコマンドを表示する
STEP="脆弱性の通知を有効にする"
if ! gh api -X PUT "repos/$OWNER/$NAME/vulnerability-alerts" >/dev/null; then
  echo "注意: 脆弱性の通知（Dependabot alerts）を有効にできませんでした。あとで次を実行してください:" >&2
  echo "  gh api -X PUT repos/$OWNER/$NAME/vulnerability-alerts" >&2
fi

STEP="VS Code を開く"
code "$APP"

trap - ERR
echo ""
echo "OK: $APP を作り、GitHub（$OWNER/$NAME・private）に push しました。"
echo "push で CI（自動検査）が動きます。結果は https://github.com/$OWNER/$NAME/actions で確認できます。"
echo "VS Code が開いたら「Reopen in Container」を選んでください。"
