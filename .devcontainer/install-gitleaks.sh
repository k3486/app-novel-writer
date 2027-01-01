#!/usr/bin/env bash
# gitleaks（秘密の混入検査の道具）を入れる。コンテナ作成時（postCreateCommand）に実行される。
#   使い方: .devcontainer/install-gitleaks.sh [入れる先のフォルダ]（既定 /usr/local/bin）
# 版は CI（.github/workflows/ci.yml の gitleaks-action v3.0.0 の既定の版）と同じにする。
# 取得したファイルは、公式の checksums.txt から写したハッシュと照合し、合わなければ入れない。
set -euo pipefail

VERSION="8.24.3"
DEST="${1:-/usr/local/bin}"

case "$(uname -m)" in
  x86_64) ARCH="x64"; SHA256="9991e0b2903da4c8f6122b5c3186448b927a5da4deef1fe45271c3793f4ee29c" ;;
  aarch64 | arm64) ARCH="arm64"; SHA256="5f2edbe1f49f7b920f9e06e90759947d3c5dfc16f752fb93aaafc17e9d14cf07" ;;
  *) echo "gitleaks: この CPU（$(uname -m)）には対応していない" >&2; exit 1 ;;
esac

FILE="gitleaks_${VERSION}_linux_${ARCH}.tar.gz"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -fsSL -o "$TMP/$FILE" "https://github.com/gitleaks/gitleaks/releases/download/v${VERSION}/${FILE}"
echo "$SHA256  $TMP/$FILE" | sha256sum -c --quiet - \
  || { echo "gitleaks: ハッシュが合わない（取得したファイルが公式のものと違う）。入れずに止める" >&2; exit 1; }
tar -xzf "$TMP/$FILE" -C "$TMP" gitleaks

mkdir -p "$DEST" 2>/dev/null || sudo mkdir -p "$DEST"
if [[ -w "$DEST" ]]; then
  install -m 0755 "$TMP/gitleaks" "$DEST/gitleaks"
else
  sudo install -m 0755 "$TMP/gitleaks" "$DEST/gitleaks"
fi
echo "gitleaks $("$DEST/gitleaks" version) を $DEST に入れた"
