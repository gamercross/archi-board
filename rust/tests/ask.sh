#!/bin/sh
# ab ask · ab fix 시험 — 기록 읽기 → 묻기 → 그 블록만 고치기. 지어낸 작은 저장소를 만들어 돌린다(AI는 부르지 않는다).
#   ① 같은 기록을 두 번 읽으면 같은 글 · 읽기는 아무것도 쓰지 않는다
#   ② 「나중에」(아무것도 안 부름) · 「아니야」에서 보드 폴더가 그대로다
#   ③ 「고쳐」에서 바뀐 블록 파일은 하나이고 「기준:」이 올라간다
#   ④ 다른 블록 · 뽑은 파일 · 새 파일 · 지우기 · 이름 바꾸기는 막고 되돌린다(막은 글은 남긴다)
#   ⑤ 대소문자 · 자모만 바뀐 이름에서도 열기 전 모습 그대로 · 못 되돌리면 「같다」고 하지 않는다
#   ⑥ 연 뒤에 커밋이 생겼거나 합치는 중이면 되돌리지 않고 멈춘다 · --keep은 되돌리지 않고 닫는다
#   ⑦ 기준이 없거나 자리가 저장소 밖인 블록은 그 블록만 「못 봄」
# 쓰는 법: sh rust/tests/ask.sh [ab 실행 파일]   (없으면 rust/target/release/ab)
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-ask.XXXXXX")
trap 'rm -rf "$T"' EXIT
pass=0
fail=0
ok() { pass=$((pass + 1)); }
no() { fail=$((fail + 1)); echo "틀림 · $1"; }
has() { case $1 in *"$2"*) ok ;; *) no "$3 — 「$2」가 없다"; echo "$1" ;; esac; }
# 보드 폴더의 파일마다 sha256과 디스크에 적힌 이름 그대로 (폴더는 이름만)
sha() { if command -v shasum >/dev/null 2>&1; then shasum -a 256; else sha256sum; fi | cut -c1-64; }
sums() { (cd "$P/docs/board" && find . | LC_ALL=C sort | while read -r f; do if [ -f "$f" ]; then printf '%s %s\n' "$(sha <"$f")" "$f"; else printf 'dir %s\n' "$f"; fi; done); }
g() { git -C "$P" -c user.name=t -c user.email=t@example.invalid -c commit.gpgsign=false -c core.autocrlf=false "$@"; }

P=$T/app
B=$P/docs/board
mkdir -p "$P/src" "$B/blocks/메모"
git init -q "$P"
printf 'export const save = (t) => t;\n' >"$P/src/save.js"
printf 'export const find = (t) => t;\n' >"$P/src/find.js"
g add src >/dev/null && g commit -qm '처음'
BASE=$(g rev-parse --short=7 HEAD)
block() { # 이름 파일
    printf '블록: 메모/%s\n한줄: %s한다\n상태: 있음\n자리: app:src/%s:1\n기준: %s\n받는것: 없음\n주는것: 없음\n확인: 2026-01-01 손으로 봄\n' "$1" "$1" "$2" "$BASE" >"$B/blocks/메모/$1.md"
}
block 저장 save.js
block 찾기 find.js
"$AB" blocks "$B/blocks" "$B" --title '시험 보드' >/dev/null || no "보드를 뽑지 못했다"

out=$("$AB" ask "$B" 2>&1)
has "$out" '바뀐 블록 0개' "커밋 전"
has "$out" '물을 것이 없다' "커밋 전"

printf 'export const save = (t) => t.trim();\n' >"$P/src/save.js"
g add src >/dev/null && g commit -qm '저장할 때 빈칸을 다듬는다'
printf 'x\n' >"$P/other.txt"
g add other.txt >/dev/null && g commit -qm '상관없는 파일'

# ① 두 번 읽어도 같고, 쓰지 않는다
before=$(sums)
a=$("$AB" ask "$B" 2>&1)
b=$("$AB" ask "$B" 2>&1)
[ "$a" = "$b" ] && ok || no "두 번 읽은 글이 다르다"
[ "$(sums)" = "$before" ] && ok || no "읽기만 했는데 보드 폴더가 바뀌었다"
[ ! -e "$P/.git/archi-board" ] && ok || no "읽기만 했는데 떠 둔 것이 생겼다"
has "$a" '바뀐 블록 1개' "읽기"
has "$a" '1. 무엇이 바뀌었나:' "첫 줄"
has "$a" '저장할 때 빈칸을 다듬는다' "첫 줄의 커밋"
has "$a" '2. 어느 블록을 고치나: 메모/저장' "둘째 줄"
has "$a" '3. 토큰이 얼마나 드나: 어림' "셋째 줄"
has "$a" '고르기: 고쳐 · 나중에 · 아니야' "고르기"
case $a in *'상관없는 파일'*) no "자리 밖의 커밋이 섞였다" ;; *) ok ;; esac

# ③ 고쳐
start=$(sums)
out=$("$AB" fix "$B" 메모/저장 2>&1) || no "열지 못했다: $out"
has "$out" 't.trim()' "바뀐 차이"
has "$("$AB" ask "$B" 2>&1)" '열어 둔 고침이 있다' "연 동안 묻기"
"$AB" fix "$B" 메모/찾기 >/dev/null 2>&1 && no "열어 둔 채로 또 열렸다" || ok
sed 's/^한줄: .*/한줄: 빈칸을 다듬어 저장한다/' "$B/blocks/메모/저장.md" >"$T/x" && cp "$T/x" "$B/blocks/메모/저장.md"
out=$("$AB" fix "$B" --done 2>&1) || no "고친 것을 받지 않았다: $out"
has "$out" '됐다: 메모/저장 하나를' "검사"
changed=$(printf '%s\n%s\n' "$start" "$(sums)" | LC_ALL=C sort | uniq -u | awk '{print $2}' | LC_ALL=C sort -u | tr '\n' ' ')
case $changed in *'blocks/메모/찾기.md'*) no "다른 블록이 바뀌었다" ;; *'blocks/메모/저장.md'*) ok ;; *) no "고친 블록이 그대로다 ($changed)" ;; esac
grep -q "^기준: $(g rev-parse --short=7 HEAD)\$" "$B/blocks/메모/저장.md" && ok || no "기준이 오르지 않았다"
"$AB" blocks "$B/blocks" "$B" --title '시험 보드' --check >/dev/null 2>&1 && ok || no "뽑은 보드가 블록과 다르다"
has "$("$AB" ask "$B" 2>&1)" '물을 것이 없다' "고친 뒤"

# ④ 막기 — 다시 바뀌게 한 뒤, 건드리면 안 되는 것을 건드린다
printf 'export const save = (t) => t.trim().slice(0, 99);\n' >"$P/src/save.js"
g add src >/dev/null && g commit -qm '길이를 자른다'
blocked() { # 설명
    keep=$(sums)
    "$AB" fix "$B" 메모/저장 >/dev/null 2>&1 || no "$1: 열지 못했다"
    eval "$2"
    out=$("$AB" fix "$B" --done 2>&1) && no "$1: 막지 않았다"
    has "$out" '막음 · ' "$1"
    [ "$(sums)" = "$keep" ] && ok || no "$1: 되돌린 뒤 보드 폴더가 열기 전과 다르다"
}
good='printf -- "- 더할 일\n" >>"$B/blocks/메모/저장.md"'
blocked '다른 블록 한 글자' "$good; printf x >>\"\$B/blocks/메모/찾기.md\""
grep -rq 'x$' "$P/.git/archi-board" && ok || no "막은 글이 남지 않았다"
blocked '뽑은 파일 손대기' 'printf "//\n" >>"$B/board-data.js"'
blocked '새 블록 만들기' 'cp "$B/blocks/메모/찾기.md" "$B/blocks/메모/새것.md"'
blocked '다른 블록 지우기' 'rm "$B/blocks/메모/찾기.md"'
blocked '블록 이름 바꾸기' 'sed "s#^블록: 메모/저장#블록: 메모/담기#" "$B/blocks/메모/저장.md" >"$T/x" && cp "$T/x" "$B/blocks/메모/저장.md"'
blocked '읽히지 않는 블록' 'sed "s/^상태: .*/상태: 아마/" "$B/blocks/메모/저장.md" >"$T/x" && cp "$T/x" "$B/blocks/메모/저장.md"'

# 손대지 않고 닫으면 기준은 그대로
keep=$(sums)
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1
has "$("$AB" fix "$B" --done 2>&1)" '바뀐 글이 없다' "그냥 닫기"
[ "$(sums)" = "$keep" ] && ok || no "그냥 닫았는데 바뀌었다"

# ② 나중에 = 아무것도 안 부름 → 다시 묻는다. 아니야 → 보드 폴더는 그대로, 다시 묻지 않는다
has "$("$AB" ask "$B" 2>&1)" '바뀐 블록 1개' "나중에 뒤"
keep=$(sums)
out=$("$AB" fix "$B" --no 메모/저장 2>&1) || no "아니야가 안 됐다: $out"
[ "$(sums)" = "$keep" ] && ok || no "아니야인데 보드 폴더가 바뀌었다"
has "$("$AB" ask "$B" 2>&1)" '물을 것이 없다' "아니야 뒤"
[ -z "$(g status --porcelain | grep -v '^?? docs/$')" ] && ok || no "프로젝트에 보드 밖의 흔적이 남았다"
# 아니야 뒤의 새 커밋은 다시 묻는다
printf 'export const save = (t) => String(t).trim();\n' >"$P/src/save.js"
g add src >/dev/null && g commit -qm '글이 아닌 것도 받는다'
out=$("$AB" ask "$B" 2>&1)
has "$out" '커밋 1개' "아니야 뒤의 새 커밋"

# 이 저장소에 없는 자리는 알린다
sed "s#^자리: .*#자리: other:lib/none.js#" "$B/blocks/메모/찾기.md" >"$T/x" && cp "$T/x" "$B/blocks/메모/찾기.md"
has "$("$AB" ask "$B" 2>&1)" '자리를 이 저장소에서 찾지 못했다(바뀜을 볼 수 없다): 메모/찾기 ← lib/none.js' "없는 자리"

# 보드 폴더가 저장소 맨 위면 멈춘다(.git까지 되돌리게 되므로)
mkdir -p "$P/blocks"
"$AB" ask "$P" >/dev/null 2>&1
[ $? = 1 ] && ok || no "저장소 맨 위를 보드 폴더로 받았다"
rmdir "$P/blocks"

# 쓰는 법이 틀리면 2, 보드 폴더가 아니면 1
"$AB" ask >/dev/null 2>&1
[ $? = 2 ] && ok || no "인자 없이 2가 아니다"
"$AB" ask "$P/src" >/dev/null 2>&1
[ $? = 1 ] && ok || no "blocks/가 없는데 1이 아니다"

# ── 아래는 저장소를 새로 만들어 본다 ──
fresh() { # 이름 [고칠 블록 이름]
    P=$T/$1
    B=$P/docs/board
    S=${2:-저장}
    mkdir -p "$P/src" "$B/blocks/메모"
    git init -q "$P"
    printf 'a=1\n' >"$P/src/save.js"
    printf 'f=1\n' >"$P/src/find.js"
    g add src >/dev/null && g commit -qm '처음'
    BASE=$(g rev-parse --short=7 HEAD)
    block "$S" save.js
    block 찾기 find.js
    "$AB" blocks "$B/blocks" "$B" --title '시험 보드' >/dev/null || no "$1: 뽑지 못했다"
    g add docs >/dev/null && g commit -qm '보드'
    printf 'a=2\n' >"$P/src/save.js"
    g add src >/dev/null && g commit -qm '저장 고침'
}
rename() { mv "$1" "$T/moving" && mv "$T/moving" "$2"; } # 대소문자만 바꾸기는 두 번에

# ⑤ 이름의 꼴만 바뀌어도 열기 전과 같아야 한다
undone() { # 설명 고칠블록 명령 — 열고, 건드리고, --done. 막히고 파일마다 sha256 · 이름이 같아야 한다
    keep=$(sums)
    "$AB" fix "$B" "메모/$2" >/dev/null 2>&1 || no "$1: 열지 못했다"
    eval "$3"
    out=$("$AB" fix "$B" --done 2>&1) && no "$1: 막지 않았다"
    [ "$(sums)" = "$keep" ] && ok || { no "$1: 되돌린 뒤 열기 전과 다르다"; printf '%s\n--- 열기 전\n%s\n--- 지금\n%s\n' "$out" "$keep" "$(sums)"; }
    has "$out" '다시 재 보니 보드 폴더는 열기 전과 같다' "$1"
}
fresh case-other
cp "$B/blocks/메모/찾기.md" "$B/blocks/메모/Memo.md"
sed 's#^블록: .*#블록: 메모/Memo#' "$B/blocks/메모/Memo.md" >"$T/x" && cp "$T/x" "$B/blocks/메모/Memo.md"
undone '다른 블록의 대소문자' 저장 'rename "$B/blocks/메모/Memo.md" "$B/blocks/메모/memo.md"'
fresh case-target Save
undone '고칠 블록의 대소문자' Save 'rename "$B/blocks/메모/Save.md" "$B/blocks/메모/save.md"'
fresh jamo
NFD=$(printf '\341\204\216\341\205\241\341\206\275\341\204\200\341\205\265.md') # 「찾기」를 자모로 풀어 쓴 꼴
rename "$B/blocks/메모/찾기.md" "$B/blocks/메모/$NFD"
undone '자모 풀린 이름을 모아 쓴 이름으로' 저장 'cp "$B/blocks/메모/$NFD" "$T/same" && rm "$B/blocks/메모/$NFD" && cp "$T/same" "$B/blocks/메모/찾기.md"'
fresh case-dir
mkdir -p "$B/blocks/Notes"
printf '블록: Notes/one\n한줄: 하나\n상태: 있음\n확인: 2026-01-01 봄\n' >"$B/blocks/Notes/one.md"
undone '덩어리 폴더의 대소문자' 저장 'rename "$B/blocks/Notes" "$B/blocks/notes"'

# 못 되돌리면 「같다」고 하지 않고, 무엇이 다른지와 막음 자리를 말한다
fresh stuck
keep=$(sums)
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1
printf 'x\n' >>"$B/blocks/메모/찾기.md"
chmod a-w "$B/blocks/메모/찾기.md"
if [ -w "$B/blocks/메모/찾기.md" ]; then
    echo "건너뜀 · 읽기 전용이 듣지 않는 사용자(root)"
    chmod u+w "$B/blocks/메모/찾기.md"
else
    out=$("$AB" fix "$B" --done 2>&1) && no "못 되돌렸는데 0으로 끝났다"
    case $out in *'열기 전과 같다'*) no "못 되돌렸는데 같다고 했다" ;; *) ok ;; esac
    has "$out" '다 되돌리지 못했다 — 열기 전과 다른 것: blocks/메모/찾기.md' "못 되돌림"
    has "$out" '막음-1' "막음 자리"
    has "$("$AB" ask "$B" 2>&1)" '열어 둔 고침이 있다' "못 되돌리면 열린 채"
    chmod u+w "$B/blocks/메모/찾기.md"
    out=$("$AB" fix "$B" --done 2>&1)
    has "$out" '다시 재 보니 보드 폴더는 열기 전과 같다' "까닭을 없애고 다시"
    [ "$(sums)" = "$keep" ] && ok || no "다시 한 뒤에도 열기 전과 다르다"
fi

# ⑥ 열어 둔 것을 잊은 뒤
fresh forgot
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1
has "$("$AB" fix "$B" 메모/저장 2>&1)" '연 때 20' "언제 열었는지"
printf -- '- 며칠 뒤 더한 일\n' >>"$B/blocks/메모/찾기.md"
block 새것 find.js
g add docs >/dev/null && g commit -qm '보드에 새 블록'
keep=$(sums)
out=$("$AB" fix "$B" --done 2>&1) && no "연 뒤에 커밋이 있는데 0으로 끝났다"
[ "$(sums)" = "$keep" ] && ok || no "연 뒤에 커밋이 있는데 되돌렸다"
has "$out" '저절로 되돌리지 않는다' "멈춤"
has "$out" '연 뒤에 HEAD가 바뀌었다' "까닭"
has "$out" '--keep' "닫는 길"
has "$("$AB" ask "$B" 2>&1)" '연 뒤에 HEAD가 바뀌었다' "ask도 알린다"
out=$("$AB" fix "$B" --keep 2>&1) || no "--keep이 안 됐다: $out"
has "$out" '닫았다(되돌리지 않았다)' "--keep"
[ "$(sums)" = "$keep" ] && ok || no "--keep이 보드 폴더를 바꿨다"
[ -n "$(find "$P/.git/archi-board" -path '*닫음-1/blocks/메모/저장.md')" ] && ok || no "--keep 뒤에 열기 전 글이 없다"
has "$("$AB" ask "$B" 2>&1)" '고르기: 고쳐' "--keep 뒤에 다시 묻는다"
"$AB" fix "$B" --keep >/dev/null 2>&1 && no "열지 않았는데 --keep이 0" || ok
# 받다가 부딪쳐 합치기가 진행 중이면 HEAD는 그대로다 — 그래도 되돌리면 동료의 글이 합친 것에서 빠진다
fresh merging
main=$(g symbolic-ref --short HEAD)
g switch -qc other
printf 'a=3\n' >"$P/src/save.js"
printf -- '- 동료가 더한 일\n' >>"$B/blocks/메모/찾기.md"
g add -A >/dev/null && g commit -qm '동료'
g switch -q "$main"
printf 'a=4\n' >"$P/src/save.js"
g add -A >/dev/null && g commit -qm '내 것'
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1 || no "합치기: 열지 못했다"
g merge -q other >/dev/null 2>&1 && no "부딪치지 않았다"
keep=$(sums)
out=$("$AB" fix "$B" --done 2>&1) && no "합치는 중인데 0으로 끝났다"
[ "$(sums)" = "$keep" ] && ok || no "합치는 중인데 되돌렸다"
has "$out" '합치기 중이라 끝나지 않았다' "합치는 중"

# --keep은 보드를 못 읽어도(링크) 빠져나가는 길이다
fresh linked
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1
ln -s nowhere "$B/link"
out=$("$AB" fix "$B" --keep 2>&1) || no "링크가 있으면 --keep도 막힌다: $out"
has "$out" '지금 모습과 견주지 못했다' "링크"
has "$("$AB" ask "$B" 2>&1)" '고르기: 고쳐' "링크 뒤에 닫혔다"

# 되돌릴 것이 없으면 HEAD가 바뀌어도 평소처럼 닫는다
fresh moved
"$AB" fix "$B" 메모/저장 >/dev/null 2>&1
printf 'f=2\n' >"$P/src/find.js"
g add src >/dev/null && g commit -qm '고치는 동안의 커밋'
printf -- '- 더함\n' >>"$B/blocks/메모/저장.md"
sed 's/^한줄: .*/한줄: 고쳤다/' "$B/blocks/메모/저장.md" | grep -v '^- ' >"$T/x" && cp "$T/x" "$B/blocks/메모/저장.md"
has "$("$AB" fix "$B" --done 2>&1)" '됐다: 메모/저장' "그 블록만 고쳤으면 닫힌다"

# ⑦ 블록 하나를 못 봐도 나머지는 묻는다
fresh unseen
blind() { printf '블록: 메모/%s\n한줄: 줄\n상태: 있음\n자리: %s\n기준: %s\n확인: 2026-01-01 봄\n' "$1" "$2" "$3" >"$B/blocks/메모/$1.md"; }
blind 찾기 src/find.js 0000000
blind 밖 '../../secret.txt' "$BASE"
blind 주소 'https://example.com/a.js' "$BASE"
blind 절대 '/etc/passwd' "$BASE"
out=$("$AB" ask "$B" 2>&1) || no "못 볼 블록이 있다고 ask가 멈췄다: $out"
has "$out" '못 본 블록 4개' "못 본 수"
has "$out" '못 봄: 메모/찾기 — 기준 커밋 「0000000」' "없는 기준"
has "$out" '못 봄: 메모/밖 — 자리 「../../secret.txt」이 저장소 밖이다' "밖의 길"
has "$out" '못 봄: 메모/주소 — 자리 「https://example.com/a.js」은 주소다' "주소"
has "$out" '못 봄: 메모/절대 — 자리 「/etc/passwd」이 저장소 밖이다' "절대 길"
has "$out" '2. 어느 블록을 고치나: 메모/저장' "나머지는 묻는다"
has "$("$AB" fix "$B" 메모/찾기 2>&1)" '메모/찾기: 기준 커밋' "못 보는 블록은 열지 않는다"
has "$("$AB" fix "$B" 메모/밖 2>&1)" '저장소 밖이다' "밖의 블록은 열지 않는다"
blind 저장 src/save.js 0000000
has "$("$AB" ask "$B" 2>&1)" '물을 것이 없다 — 못 본 블록은' "모두 못 볼 때"

echo "ask.sh: 맞음 $pass · 틀림 $fail"
[ "$fail" = 0 ]
