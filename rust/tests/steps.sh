#!/bin/sh
# ab steps 시험 — 엔진 v2의 단계 순서 표를 두 곳에서 뽑아 바이트까지 견준다.
#   ① node tools/steps.mjs(engine/v2/steps.js의 table)와 ab steps(rust/src/steps.rs)가 같은 표를 내는지 — 본보기 보드 둘 · 옛 꼴 보드 · 규칙 보드
#   ② 본보기 보드 둘의 표가 사람이 보고 맞다고 한 견본(rust/tests/steps/)과 같은지 — 규칙이나 보드가 바뀌면 여기서 먼저 보인다
# 쓰는 법: sh rust/tests/steps.sh [ab 실행 파일]   (없으면 rust/target/release/ab). 저장소 맨 위에서 돌린다.
# 견본을 다시 뽑을 때: node tools/steps.mjs <보드> > rust/tests/steps/<이름>.md 로 쓰고, 바뀐 줄(어느 창이 어느 단계로 갔나)을 눈으로 본다.
# 필요한 것: node · cmp · diff
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
cd "$here" || exit 2
G=rust/tests/steps
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-steps.XXXXXX")
trap 'rm -rf "$T"' EXIT
pass=0
fail=0
ok() { pass=$((pass + 1)); }
no() { fail=$((fail + 1)); echo "다름 · $1"; }

# same 보드 — node와 ab가 같은 표
same() {
  node tools/steps.mjs "$1" >"$T/node.md" 2>"$T/node.err" || { no "$1 — node가 표를 내지 못했다"; head -3 "$T/node.err"; return; }
  "$AB" steps "$1" >"$T/ab.md" 2>"$T/ab.err" || { no "$1 — ab가 표를 내지 못했다"; head -3 "$T/ab.err"; return; }
  if cmp -s "$T/node.md" "$T/ab.md"; then ok; else no "$1 — node와 ab의 표가 다르다"; diff "$T/node.md" "$T/ab.md" | head -20; fi
}
# golden 보드 견본 — ab의 표가 견본과 같다
golden() {
  "$AB" steps "$1" >"$T/ab.md" 2>"$T/ab.err"
  if cmp -s "$T/ab.md" "$2"; then ok; else no "$1 — 표가 견본 $2와 다르다"; diff "$2" "$T/ab.md" | head -20; fi
}

for b in examples/memo/board-data.js docs/board/board-data.js tools/fixtures/v2/old-1.0.js tools/fixtures/v2/cards-time.js \
  tools/fixtures/v2/view-only.js tools/fixtures/v2/empty.js tools/fixtures/v2/rules.js; do
  same "$b"
done
golden examples/memo/board-data.js $G/memo.md
golden docs/board/board-data.js $G/board.md
golden tools/fixtures/v2/rules.js $G/rules.md

# step 칸이 없는 예전 데이터: 본보기 보드에서 step 줄을 지워도 그대로 읽히고, 그 두 창만 규칙이 고른 단계로 돌아간다
mkdir "$T/old"
grep -v "^ *step: '[a-z]*',$" docs/board/board-data.js >"$T/old/board-data.js"
cp docs/board/diagrams.js "$T/old/"
same "$T/old/board-data.js"
"$AB" steps "$T/old/board-data.js" >"$T/old.md" 2>/dev/null
n=$(diff "$T/old.md" $G/board.md | grep -c '^[<>] |')
if grep -q 'step 칸 0$' "$T/old.md" && [ "$n" = 4 ]; then ok; else no "step 칸을 지운 본보기 보드 — step 칸 0이 아니거나 바뀐 줄이 두 창(4줄)이 아니다($n)"; fi

# 끝 번호
"$AB" steps >/dev/null 2>&1; [ $? = 2 ] && ok || no "보드를 주지 않으면 2"
"$AB" steps "$T/none.js" >/dev/null 2>&1; [ $? = 1 ] && ok || no "없는 파일은 1"

echo "ab steps 시험 — 맞음 $pass · 다름 $fail"
[ "$fail" = 0 ]
