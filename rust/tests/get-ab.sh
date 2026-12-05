#!/bin/sh
# skills/archi-board/scripts/get-ab.sh 시험 — 임시 HOME과 이 컴퓨터 안의 작은 서버(127.0.0.1)로만 한다.
#   맞는 확인값이면 ~/.archi-board/bin/ab에 놓이고, 한 글자라도 다르면 아무것도 남지 않는다.
# 쓰는 법: sh rust/tests/get-ab.sh [ab 실행 파일]   (작은 서버를 띄우려고 node를 쓴다)
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
GET=$here/skills/archi-board/scripts/get-ab.sh
T=$(mktemp -d "${TMPDIR:-/tmp}/ab-get.XXXXXX")
pass=0
fail=0
ok() { pass=$((pass + 1)); }
bad() { fail=$((fail + 1)); echo "틀림 · $1"; }
sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi; }

# 내려받을 판 — 모든 꼴의 이름에 같은 실행 파일을 둔다(어느 컴퓨터에서 돌려도 받게)
TAG=ab-v9.9.9
mkdir -p "$T/srv/$TAG"
TARGETS="aarch64-apple-darwin x86_64-apple-darwin x86_64-unknown-linux-musl aarch64-unknown-linux-musl"
for t in $TARGETS; do cp "$AB" "$T/srv/$TAG/ab-$t"; done
S=$(sha "$AB")

# 작은 서버 — 파일을 그대로 주고, 없으면 404
cat >"$T/serve.mjs" <<'EOF'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2];
const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end('no'); } else { r.writeHead(200); r.end(b); } }); });
s.listen(0, '127.0.0.1', () => { fs.writeFileSync(path.join(root, '..', 'port'), String(s.address().port)); });
EOF
node "$T/serve.mjs" "$T/srv" &
SRV=$!
trap 'kill $SRV 2>/dev/null; wait $SRV 2>/dev/null; rm -rf "$T"' EXIT
i=0; while [ ! -s "$T/port" ] && [ $i -lt 50 ]; do sleep 0.1; i=$((i + 1)); done
BASE="http://127.0.0.1:$(cat "$T/port")"

list() { # 판 · 확인값 → 목록 파일
  { echo "# 시험용"; echo "version $1"; for t in $TARGETS; do echo "$t $2"; done; } >"$T/release.txt"
}
try() { # 이름 → 결과는 $code, 집은 $H
  H=$T/home-$1; rm -rf "$H"; mkdir -p "$H"
  env HOME="$H" AB_BASE_URL="$BASE" AB_RELEASE_FILE="$T/release.txt" sh "$GET" >"$T/out" 2>&1
  code=$?
}

list "$TAG" "$S"
try good
if [ "$code" = 0 ] && cmp -s "$AB" "$H/.archi-board/bin/ab" && [ -x "$H/.archi-board/bin/ab" ]; then ok; else bad "맞는 확인값인데 놓이지 않았다 ($code): $(cat "$T/out")"; fi
# 놓인 ab가 훅으로 돈다
if printf '' | "$H/.archi-board/bin/ab" hook; then ok; else bad '놓인 ab가 돌지 않는다'; fi
# 다시 받아도 된다(덮어쓴다)
env HOME="$H" AB_BASE_URL="$BASE" AB_RELEASE_FILE="$T/release.txt" sh "$GET" >/dev/null 2>&1 && ok || bad '두 번째 받기가 실패했다'

# 확인값 한 글자만 다르게
first=$(printf '%s' "$S" | cut -c1)
if [ "$first" = 0 ]; then other=1; else other=0; fi
list "$TAG" "$other$(printf '%s' "$S" | cut -c2-)"
try onechar
if [ "$code" != 0 ] && [ ! -e "$H/.archi-board" ] && [ -z "$(ls -A "$H")" ]; then ok; else bad "확인값이 다른데 무엇이 남았다 ($code): $(ls -A "$H")"; fi
grep -q '확인값' "$T/out" && ok || bad "확인값이 다르다는 말이 없다: $(cat "$T/out")"

# 이미 있는 ab는 틀린 판을 받아도 그대로 둔다
H=$T/home-keep; mkdir -p "$H/.archi-board/bin"; printf 'old' >"$H/.archi-board/bin/ab"
env HOME="$H" AB_BASE_URL="$BASE" AB_RELEASE_FILE="$T/release.txt" sh "$GET" >/dev/null 2>&1
if [ "$(cat "$H/.archi-board/bin/ab")" = old ] && [ "$(ls -A "$H/.archi-board/bin")" = ab ]; then ok; else bad '틀린 판이 있던 ab를 건드렸다'; fi

# 서버에 없는 판
list ab-v0.0.0 "$S"
try missing
if [ "$code" != 0 ] && [ -z "$(ls -A "$H")" ]; then ok; else bad "없는 판인데 무엇이 남았다 ($code)"; fi

# 아직 낸 판이 없음(목록이 비었다)
{ echo "# 비었다"; echo "version"; } >"$T/release.txt"
try empty
if [ "$code" != 0 ] && [ -z "$(ls -A "$H")" ]; then ok; else bad "빈 목록인데 무엇이 남았다 ($code)"; fi

# 저장소의 진짜 목록 파일도 읽힌다 — 목록이 비었으면 "아직"이 나오고 1, 채워졌으면 그 판의 주소를 셈해 받으러 간다
# (서버는 시험용이라 받기는 404로 끝나도 된다. 진짜 GitHub로는 나가지 않는다.)
REAL=$here/skills/archi-board/scripts/ab-release.txt
RVER=$(awk '$1=="version"{print $2; exit}' "$REAL")
env HOME="$T/home-real" AB_BASE_URL="$BASE" sh "$GET" >"$T/out" 2>&1; code=$?
if [ -z "$RVER" ]; then
  if [ "$code" != 0 ] && grep -q '아직' "$T/out"; then ok; else bad "빈 목록 파일인데 '아직'과 1이 아니다 ($code): $(cat "$T/out")"; fi
else
  if grep -q "받는다: $BASE/$RVER/ab-" "$T/out"; then ok; else bad "저장소 목록 파일의 판($RVER)을 읽어 주소를 셈하지 못했다 ($code): $(cat "$T/out")"; fi
fi

echo "맞다 $pass · 틀리다 $fail"
[ "$fail" = 0 ]
