#!/bin/sh
# ab(archi-board의 Rust 도구)를 GitHub Releases에서 받아 ~/.archi-board/bin/ab에 놓는다.
#   판과 확인값(sha256)은 저장소의 ab-release.txt에 적힌 것만 믿는다. 맞을 때만 놓고, 틀리면 받은 것을 지우고 끝낸다.
#   관리자 권한을 쓰지 않는다. 훅은 이 스크립트를 부르지 않는다 — 사람이(또는 사람이 시킨 Claude가) 한 번 돌린다.
# 쓰는 법: sh get-ab.sh
# 윈도우: 이 스크립트 대신 손으로 받는다 — references/ab.md의 "윈도우" 칸.
# 시험용으로만: AB_BASE_URL(받을 곳) · AB_RELEASE_FILE(목록 파일)을 바꿀 수 있다. 확인값은 그래도 본다.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
list=${AB_RELEASE_FILE:-$here/ab-release.txt}
base=${AB_BASE_URL:-https://github.com/gamercross/archi-board/releases/download}
dest=$HOME/.archi-board/bin

say() { printf 'get-ab: %s\n' "$*" >&2; }

os=$(uname -s)
arch=$(uname -m)
# 맥의 Rosetta 안에서는 uname이 x86_64라고 말한다 — 애플 칩이면 애플용을 받는다
if [ "$os" = Darwin ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ]; then arch=arm64; fi
case "$os/$arch" in
  Darwin/arm64) target=aarch64-apple-darwin ;;
  Darwin/x86_64) target=x86_64-apple-darwin ;;
  Linux/x86_64 | Linux/amd64) target=x86_64-unknown-linux-musl ;;
  Linux/aarch64 | Linux/arm64) target=aarch64-unknown-linux-musl ;;
  MINGW* | MSYS* | CYGWIN*) say "윈도우는 손으로 받아요 — references/ab.md의 \"윈도우\" 칸. 그동안은 node 도구가 그대로 돈다."; exit 1 ;;
  *) say "이 컴퓨터($os/$arch)용 ab는 없다. node 도구가 그대로 돈다."; exit 1 ;;
esac

version=$(sed -n 's/^version[[:space:]]*//p' "$list" | head -n 1)
want=$(awk -v t="$target" '$1 == t { print $2; exit }' "$list")
if [ -z "$version" ] || [ -z "$want" ]; then
  say "아직 낸 판이 없다(${list}에 ${target}의 판 · 확인값이 비었다). node 도구가 그대로 돈다."
  exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then sum() { sha256sum "$1" | cut -d' ' -f1; }
elif command -v shasum >/dev/null 2>&1; then sum() { shasum -a 256 "$1" | cut -d' ' -f1; }
else say "확인값을 셀 도구(sha256sum · shasum)가 없다."; exit 1; fi

work=$(mktemp -d "${TMPDIR:-/tmp}/get-ab.XXXXXX")
trap 'rm -rf "$work"' EXIT INT TERM
url="$base/$version/ab-$target"
say "받는다: $url"
case $base in https://*) proto="--proto =https --tlsv1.2" ;; *) proto= ;; esac
if command -v curl >/dev/null 2>&1; then
  # shellcheck disable=SC2086
  curl -fsSL $proto -o "$work/ab" "$url" || { say "받지 못했다."; exit 1; }
elif command -v wget >/dev/null 2>&1; then
  wget -q -O "$work/ab" "$url" || { say "받지 못했다."; exit 1; }
else
  say "curl도 wget도 없다."; exit 1
fi

got=$(sum "$work/ab")
if [ "$got" != "$want" ]; then
  say "확인값이 다르다 — 받은 것을 지웠다. 바라던 값 $want, 받은 값 $got"
  exit 1
fi
chmod 755 "$work/ab"
if ! printf '' | "$work/ab" hook >/dev/null 2>&1; then
  say "받은 ab가 이 컴퓨터에서 돌지 않는다 — 지웠다."
  exit 1
fi
mkdir -p "$dest"
cp "$work/ab" "$dest/.ab.new"
mv -f "$dest/.ab.new" "$dest/ab"
say "놓았다: $dest/ab ($version, sha256 $got)"
