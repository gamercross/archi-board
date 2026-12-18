#!/bin/sh
# ab blocks 시험 — 블록 폴더에서 보드 데이터를 뽑는다.
#   ① 본보기(examples/blocks)의 뽑은 파일이 지금 블록과 같다 · 덩어리 차례는 00_목차.md의 ## 차례
#   ② 블록 하나를 고치면 그 덩어리 파일만 바뀐다 (셈이 바뀌면 요약도 — 다른 덩어리 파일은 그대로)
#   ③ 요약 · 모두 편 한 파일이 ab check와 check.mjs를 지난다
#   ④ 처음 받는 요약이 150KB 안이다 — 본보기와, 지어낸 큰 블록 폴더(덩어리 60 · 블록 3,000)
#   ⑥ 블록 파일 옆 그림 파일(이름.그림.json) → 덩어리 파일의 diagrams · 들여 쓴 채울 일 · 상태와 줄이 어긋날 때의 경고 · 덩어리 하나에 블록 400개일 때의 파일 크기
#   ⑤ 잘못된 블록은 아무것도 쓰지 않고 1 · 인자가 없으면 2 · 풀어 쓴 한글 폴더 이름 · 남은 옛 파일 알림
# 쓰는 법: sh rust/tests/blocks.sh [ab 실행 파일]   (없으면 rust/target/release/ab). 저장소 맨 위에서 돌린다.
# 본보기를 다시 뽑을 때: ab blocks examples/blocks/blocks examples/blocks --title '메모 앱 블록 보드'
# 필요한 것: node(③의 check.mjs) · cmp · wc
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
cd "$here" || exit 2
SRC=examples/blocks/blocks
TITLE='메모 앱 블록 보드'
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-blocks.XXXXXX")
trap 'rm -rf "$T"' EXIT
pass=0
fail=0
ok() { pass=$((pass + 1)); }
no() { fail=$((fail + 1)); echo "다름 · $1"; }
# changed 폴더A 폴더B — 두 폴더에서 글이 다른 파일 이름(차례대로, 빈칸으로 이음)
changed() { (cd "$1" && find . -type f | sort) | while read -r f; do cmp -s "$1/$f" "$2/$f" || printf '%s ' "${f#./}"; done; }

# ① 본보기가 지금 블록과 같다
if "$AB" blocks $SRC examples/blocks --title "$TITLE" --check >"$T/check.txt" 2>&1; then ok; else no "본보기의 뽑은 파일이 블록과 다르다 — 다시 뽑는다"; cat "$T/check.txt"; fi
first=$(grep -o 'title: "[^"]*", weight' examples/blocks/board-data.js | head -1)
[ "$first" = 'title: "쓰기", weight' ] && ok || no "덩어리 차례가 00_목차.md의 ## 차례가 아니다 ($first)"

# ② 블록 하나를 고치면 그 덩어리 파일만
cp -R $SRC "$T/src"
"$AB" blocks "$T/src" "$T/a" --title "$TITLE" >/dev/null 2>&1 || no "뽑지 못했다"
printf '%s\n' '- 꼬리표를 지우는 단추' >>"$T/src/찾기/꼬리표로_찾기.md"
"$AB" blocks "$T/src" "$T/b" --title "$TITLE" >/dev/null 2>&1
c=$(changed "$T/a" "$T/b")
[ "$c" = 'chunk/찾기.js ' ] && ok || no "채울것 한 줄을 더했는데 바뀐 파일이 그 덩어리 파일 하나가 아니다 ($c)"
# 같은 폴더에 다시 뽑으면 바뀐 파일만 쓴다
cp -R "$T/a" "$T/again"
out=$("$AB" blocks "$T/src" "$T/again" --title "$TITLE" 2>&1)
case $out in *'쓴 파일 1 — chunk/찾기.js'*) ok ;; *) no "다시 뽑을 때 쓴 파일이 그 덩어리 파일 하나가 아니다"; echo "$out" ;; esac
out=$("$AB" blocks "$T/src" "$T/again" --title "$TITLE" 2>&1)
case $out in *'바뀐 파일 없음'*) ok ;; *) no "바뀐 것이 없는데 파일을 썼다"; echo "$out" ;; esac
# 상태가 바뀌면 셈이 달라져 요약도 바뀐다. 다른 덩어리 파일은 그대로다
sed 's/^상태: 없음$/상태: 채울 것/' "$T/src/맞추기/겹침_풀기.md" >"$T/x.md" && mv "$T/x.md" "$T/src/맞추기/겹침_풀기.md"
"$AB" blocks "$T/src" "$T/c" --title "$TITLE" >/dev/null 2>&1
c=$(changed "$T/b" "$T/c")
[ "$c" = 'board-data.js chunk/맞추기.js ' ] && ok || no "상태를 바꿨는데 바뀐 파일이 요약과 그 덩어리 파일이 아니다 ($c)"
# 00_목차.md가 없으면 이름 차례
rm "$T/src/00_목차.md"
"$AB" blocks "$T/src" "$T/d" --title "$TITLE" >/dev/null 2>&1
first=$(grep -o 'title: "[^"]*", weight' "$T/d/board-data.js" | head -1)
[ "$first" = 'title: "맞추기", weight' ] && ok || no "00_목차.md가 없을 때 이름 차례가 아니다 ($first)"

# ③ 요약과 모두 편 한 파일이 점검을 지난다
"$AB" blocks $SRC "$T/e" --title "$TITLE" --one "$T/one.js" >/dev/null 2>&1
for f in "$T/e/board-data.js" "$T/one.js"; do
  out=$("$AB" check "$f" 2>&1) && case $out in *'잘못 0 · 경고 0'*) ok ;; *) no "ab check $f"; echo "$out" | tail -3 ;; esac || { no "ab check $f"; echo "$out" | tail -3; }
  out=$(node skills/archi-board/scripts/check.mjs "$f" 2>&1) && case $out in *'잘못 0 · 경고 0'*) ok ;; *) no "check.mjs $f"; echo "$out" | tail -3 ;; esac || { no "check.mjs $f"; echo "$out" | tail -3; }
done
case $(tail -3 "$T/one.js") in *chunks:*) no "한 파일에 나눠 싣기 칸이 남았다" ;; *) ok ;; esac
"$AB" check "$T/one.js" 2>&1 | grep -q '상자 14 · 관계 10' && ok || no "모두 편 본보기가 상자 14 · 관계 10이 아니다"
[ -f "$T/e/index.html" ] && grep -q 'v2/glance.js' "$T/e/index.html" && ok || no "index.html이 없거나 glance.js를 부르지 않는다"

# ④ 처음 받는 요약의 크기
n=$(wc -c <examples/blocks/board-data.js)
[ "$n" -le 150000 ] && ok || no "본보기의 요약이 150KB를 넘는다 ($n)"
mkdir "$T/big"
c=1
while [ $c -le 60 ]; do
  d=$(printf '덩어리%02d' $c)
  mkdir "$T/big/$d"
  b=1
  while [ $b -le 50 ]; do
    from=없음
    [ $b -gt 1 ] && from="$d/블록 $((b - 1))"
    [ $((b % 10)) = 0 ] && [ $c -gt 1 ] && from="$from, $(printf '덩어리%02d' $((c - 1)))/블록 $b"
    case $((b % 3)) in 0) st='있음' ;; 1) st='채울 것' ;; *) st='없음' ;; esac
    printf '블록: %s/블록 %d\n한줄: 지어낸 큰 보드의 블록 %d\n상태: %s\n자리: big:src/%d.js\n받는것: %s\n주는것: 없음\n확인: 2026-01-01 시험용으로 지어냄\n채울것:\n- 채울 것 한 줄\n' "$d" $b $b "$st" $b "$from" >"$T/big/$d/블록_$b.md"
    b=$((b + 1))
  done
  c=$((c + 1))
done
out=$("$AB" blocks "$T/big" "$T/bigout" --one "$T/bigone.js" 2>&1)
case $out in *'덩어리 60 · 블록 3000 '*) ok ;; *) no "큰 블록 폴더를 덩어리 60 · 블록 3000으로 읽지 못했다"; echo "$out" | head -3 ;; esac
n=$(wc -c <"$T/bigout/board-data.js")
[ "$n" -le 150000 ] && ok || no "덩어리 60 · 블록 3,000의 요약이 150KB를 넘는다 ($n)"
echo "처음 받는 요약 — 본보기 $(wc -c <examples/blocks/board-data.js | tr -d ' ')바이트 · 덩어리 60 블록 3,000은 $(echo "$n" | tr -d ' ')바이트 (150,000까지)"
out=$("$AB" check "$T/bigone.js" 2>&1) && case $out in *'상자 3000 '*'잘못 0'*) ok ;; *) no "큰 보드의 한 파일이 ab check를 지나지 못했다"; echo "$out" | tail -2 ;; esac || { no "큰 보드 ab check"; echo "$out" | tail -2; }

# ⑥ 그림 파일 · 채울 일 읽기 · 경고 · 덩어리 하나가 클 때
grep -q '"d_[0-9a-f]*_1": {"type":"state"' "$T/e/chunk/쓰기.js" && grep -q 'dia: \[{dia: "d_' "$T/e/chunk/쓰기.js" && ok || no "그림 파일이 덩어리 파일의 diagrams · rep.dia로 가지 않았다"
grep -q 'later: \["deployment", ' "$T/e/chunk/쓰기.js" && ok || no "「아직」이 rep.later로 가지 않았다"
node skills/archi-board/scripts/check.mjs "$T/one.js" 2>&1 | grep -q "다이어그램 8" && ok || no "모두 편 한 파일의 다이어그램이 8이 아니다"
cp -R $SRC "$T/pic"
printf '[{"까닭": "근거 없는 그림", "그림": {"type": "state", "nodes": []}}]' >"$T/pic/쓰기/꼬리표.그림.json"
"$AB" blocks "$T/pic" "$T/picout" >"$T/pic.txt" 2>&1
[ $? = 1 ] && grep -q '근거' "$T/pic.txt" && [ ! -e "$T/picout" ] && ok || no "근거 없는 그림은 1로 끝나고 아무것도 쓰지 않는다"
mkdir -p "$T/fill/가"
printf '블록: 가/들여\n한줄: 들여 쓴 채울 일\n상태: 채울 것\n채울것:\n  - 들여쓴 일\n* 별표 일\n' >"$T/fill/가/a.md"
printf '블록: 가/빈\n한줄: 채울 일이 안 적힘\n상태: 채울 것\n' >"$T/fill/가/b.md"
printf '블록: 가/초록\n한줄: 확인 없는 있음\n상태: 있음\n채울것:\n- 남은 일\n' >"$T/fill/가/c.md"
out=$("$AB" blocks "$T/fill" "$T/fillout" 2>&1)
grep -q '\["채울 것", \["들여쓴 일", "별표 일"\]\]' "$T/fillout/chunk/가.js" && ok || { no "들여 쓴 · 별표로 적은 채울 일을 읽지 못했다"; echo "$out" | head -5; }
grep -q '\["채울 것", "블록 파일에서 못 읽음"\]' "$T/fillout/chunk/가.js" && ok || no "「채울 것」인데 줄이 없는 블록이 「없음」으로 나온다"
[ "$(echo "$out" | grep -c '경고')" -ge 3 ] && ok || { no "상태와 줄이 어긋난 블록 셋에 경고가 없다"; echo "$out"; }
mkdir -p "$T/wide/큰것"
b=1
while [ $b -le 400 ]; do
  from=없음
  [ $b -gt 1 ] && from="큰것/블록 $((b - 1))"
  printf '블록: 큰것/블록 %d\n한줄: 덩어리 하나에 몰린 블록 %d\n상태: 채울 것\n자리: big:src/%d.js\n받는것: %s\n주는것: 없음\n채울것:\n- 채울 것 한 줄\n' $b $b $b "$from" >"$T/wide/큰것/블록_$b.md"
  b=$((b + 1))
done
"$AB" blocks "$T/wide" "$T/wideout" >/dev/null 2>&1
n=$(wc -c <"$T/wideout/chunk/큰것.js" | tr -d ' ')
[ "$n" -gt 0 ] && ok || no "블록 400개짜리 덩어리를 뽑지 못했다"
echo "덩어리 하나에 블록 400개 — 그 덩어리 파일 ${n}바이트 (요약 $(wc -c <"$T/wideout/board-data.js" | tr -d ' ')바이트). 덩어리 파일에는 한도가 없다: 카드를 열 때 통째로 받는다"

# ⑤ 잘못 · 끝 번호
cp -R $SRC "$T/bad"
sed 's|^받는것: 쓰기/꼬리표$|받는것: 쓰기/없는 블록|' "$T/bad/찾기/꼬리표로_찾기.md" >"$T/x.md" && mv "$T/x.md" "$T/bad/찾기/꼬리표로_찾기.md"
"$AB" blocks "$T/bad" "$T/badout" >"$T/bad.txt" 2>&1
[ $? = 1 ] && grep -q '받는것의 블록이 없다 — 쓰기/없는 블록' "$T/bad.txt" && [ ! -e "$T/badout" ] && ok || no "없는 블록을 가리키면 1로 끝나고 아무것도 쓰지 않는다"
cp -R $SRC "$T/bad2"
sed 's/^상태: 있음$/상태: 일부/' "$T/bad2/지키기/내보내기.md" >"$T/x.md" && mv "$T/x.md" "$T/bad2/지키기/내보내기.md"
"$AB" blocks "$T/bad2" "$T/badout" >"$T/bad.txt" 2>&1
[ $? = 1 ] && grep -q '있음 · 채울 것 · 없음만' "$T/bad.txt" && ok || no "모르는 상태는 1"
"$AB" blocks >/dev/null 2>&1; [ $? = 2 ] && ok || no "인자가 없으면 2"
"$AB" blocks "$T/none" "$T/out" >/dev/null 2>&1; [ $? = 1 ] && ok || no "없는 폴더는 1"
"$AB" blocks "$T/src" "$T/a" --title "$TITLE" --check >/dev/null 2>&1; [ $? = 1 ] && ok || no "--check는 다르면 1"
# 풀어 쓴 한글(맥의 파일 이름 꼴)로 된 폴더 · 파일 이름도 같은 덩어리로 읽는다: ㅆㅡㄱㅣ → 쓰기
apart=$(printf '\341\204\212\341\205\263\341\204\200\341\205\265')
mkdir -p "$T/nfd/$apart"
printf '블록: 쓰기/빠른 메모\n한줄: 한 줄\n상태: 있음\n확인: 2026-01-01 봄\n' >"$T/nfd/$apart/a.md"
out=$("$AB" blocks "$T/nfd" "$T/nfdout" 2>&1) && grep -q 'title: "쓰기"' "$T/nfdout/board-data.js" && ok || { no "풀어 쓴 한글 폴더 이름을 읽지 못했다"; echo "$out" | head -3; }
# 블록 폴더에서 사라진 덩어리의 파일은 지우지 않고 알린다
rm -r "$T/src/지키기"
out=$("$AB" blocks "$T/src" "$T/again" --title "$TITLE" 2>&1)
case $out in *'남아 있다'*'chunk/지키기.js'*) [ -f "$T/again/chunk/지키기.js" ] && ok || no "옛 덩어리 파일을 지웠다" ;; *) no "남은 옛 덩어리 파일을 알리지 않았다"; echo "$out" ;; esac

echo "ab blocks 시험 — 맞음 $pass · 다름 $fail"
[ "$fail" = 0 ]
