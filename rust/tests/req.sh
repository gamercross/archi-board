#!/bin/sh
# ab req 견본 시험 — 메모 앱 보드와 견본 PRD로 세 명령(번호 표 · 번호 하나 · PRD 대 보기)의 글과 끝 번호를 견본과 바이트까지 견준다.
# 쓰는 법: sh rust/tests/req.sh [ab 실행 파일]   (없으면 rust/target/release/ab). 저장소 맨 위에서 돌린다.
# 견본을 다시 뽑을 때: 아래 run 줄의 명령을 저장소 맨 위에서 돌려 rust/tests/req/의 파일에 쓰고, 바뀐 줄을 눈으로 본다.
# 필요한 것: cmp. Node는 쓰지 않는다.
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
cd "$here" || exit 2
G=rust/tests/req
B=examples/memo/board-data.js
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-req.XXXXXX")
trap 'rm -rf "$T"' EXIT
pass=0
fail=0

# check 이름 견본 기대끝번호 명령 … — 표준 출력이 견본과 같고 끝 번호가 맞는지
check() {
  name=$1 want=$2 code=$3
  shift 3
  "$@" >"$T/out" 2>"$T/err"
  got=$?
  if [ -n "$want" ] && ! cmp -s "$T/out" "$want"; then
    fail=$((fail + 1)); echo "다름 · $name — 글이 $want와 다르다"; diff "$want" "$T/out" | head -20
  elif [ "$got" != "$code" ]; then
    fail=$((fail + 1)); echo "다름 · $name — 끝 번호 $got (기대 $code)"; head -5 "$T/err"
  else
    pass=$((pass + 1))
  fi
}

check '번호 표' $G/memo.table.md 0 "$AB" req $B
check '번호 하나 FR-1' $G/memo.FR-1.txt 0 "$AB" req $B FR-1
check 'PRD 대 보기' $G/memo.prd.txt 0 "$AB" req $B --prd $G/memo-prd.md
check 'PRD 대 보기 --strict는 경고가 있으면 1' $G/memo.prd.txt 1 "$AB" req $B --prd $G/memo-prd.md --strict
check '번호 표 --md는 같은 글을 파일로' $G/memo.table.md 0 "$AB" req $B --md "$T/t.md"
if cmp -s "$T/t.md" $G/memo.table.md; then pass=$((pass + 1)); else fail=$((fail + 1)); echo "다름 · --md 파일"; fi
check '없는 번호는 1' '' 1 "$AB" req $B FR-99
check '쓰는 법이 틀리면 2' '' 2 "$AB" req
check 'reqSource가 없는데 --prd만 주면 2' '' 2 "$AB" req $B --prd
# reqSource를 적은 보드: --prd만 주면 그 PRD로, 번호 표 뒤에는 PRD 대 보기가 붙는다
mkdir "$T/rs"
sed "s|^window.BOARD = {|window.BOARD = {reqSource: {file: '$G/memo-prd.md'},|" $B >"$T/rs/board-data.js"
check 'reqSource로 PRD 대 보기' $G/memo.prd.txt 0 "$AB" req "$T/rs/board-data.js" --prd
{ cat $G/memo.table.md; echo; cat $G/memo.prd.txt; } >"$T/both"
check 'reqSource가 있으면 번호 표 뒤에 PRD 대 보기' "$T/both" 0 "$AB" req "$T/rs/board-data.js"

# 본보기 보드: 번호가 모두 이어져 있고 분석서와 번호가 맞는다
check '본보기 보드 번호 표' '' 0 "$AB" req docs/board/board-data.js --strict
check '본보기 보드와 분석서' '' 0 "$AB" req docs/board/board-data.js --prd docs/board/plan/요구사항분석서.md --strict

echo "ab req 견본 시험 — 맞음 $pass · 다름 $fail"
[ "$fail" = 0 ]
