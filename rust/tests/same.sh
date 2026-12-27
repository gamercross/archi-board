#!/bin/sh
# 옛것(Node 스크립트)과 새것(ab)이 같은 입력에 같은 글자 · 같은 끝 번호를 내는지 본다.
# 쓰는 법: sh rust/tests/same.sh [ab 실행 파일] [더 볼 board-data.js …]
#   ab를 주지 않으면 rust/target/release/ab. 보드는 docs/board · examples/memo에 더해 준 것까지.
# 필요한 것: node(옛것을 돌린다), cmp. 다른 것은 쓰지 않는다.
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
[ $# -gt 0 ] && shift
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
sc=$here/skills/archi-board/scripts
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-same.XXXXXX")
trap 'rm -rf "$T"' EXIT
pass=0
fail=0

ok() { pass=$((pass + 1)); }
bad() { fail=$((fail + 1)); echo "다름 · $1"; }

# 두 결과(옛 o, 새 n)의 표준 출력 · 끝 번호를 견준다. $2가 err면 표준 오류도 견준다.
same() {
  name=$1
  if ! cmp -s "$T/o.out" "$T/n.out"; then bad "$name — 표준 출력"; echo "  옛: $(head -c 300 "$T/o.out")"; echo "  새: $(head -c 300 "$T/n.out")"; return; fi
  if [ "$(cat "$T/o.code")" != "$(cat "$T/n.code")" ]; then bad "$name — 끝 번호 $(cat "$T/o.code") / $(cat "$T/n.code")"; return; fi
  if [ "${2:-}" = err ] && ! cmp -s "$T/o.err" "$T/n.err"; then bad "$name — 표준 오류"; echo "  옛: $(head -c 300 "$T/o.err")"; echo "  새: $(head -c 300 "$T/n.err")"; return; fi
  ok
}
# run o|n 명령 … — 결과를 $T/o.* 또는 $T/n.*에 둔다
run() { w=$1; shift; "$@" >"$T/$w.out" 2>"$T/$w.err"; echo $? >"$T/$w.code"; }
# 두 파일이 바이트까지 같은지
samefile() {
  if [ -e "$2" ] || [ -e "$3" ]; then
    if cmp -s "$2" "$3"; then ok; else bad "$1 — 파일 $(basename "$2")"; fi
  else ok; fi
}

########## 훅 ##########
P=$T/proj
mkdir -p "$P/docs/board" "$P/src/한글 폴더" "$P/two words" "$T/noboard/src" "$T/tmp-o" "$T/tmp-n"
cat >"$P/docs/board/board-data.js" <<'EOF'
// 시험용 보드 — 훅이 찾을 길을 일부러 여러 꼴로 둔다
window.BOARD = {
  format: 1, title: '훅 시험',
  elements: [
    {f: 'a', id: 'ac_core', t: 'acomp', n: '핵심', c: 'src/core.js'},
    {f: 'a', id: "ac_two", t: 'acomp', n: '둘', c: 'src/core.js · src/util.js'},
    ['a', 'arr_el', 'acomp', '배열 상자', '', 'done', 'src/util.js'],
    {f: 'a', id: 'ac_ko', t: 'acomp', n: '한글', c: 'src/한글 폴더/파일.js'},
    {f: 'a', id: 'ac_sp', t: 'acomp', n: '빈칸', c: 'two words/a "q".js'}
  ],
  objectMap: {objects: {
    store: {n: '저장', file: 'src/store.js'},
    big: {n: '큰', files: ['src/core.js']}
  }}
};
EOF
printf 'x\n' >"$P/src/core.js"
cp "$P/docs/board/board-data.js" "$T/noboard/board-data.js"

hook_case() { # 이름 env… -- 입력(JSON 글)
  name=$1; shift
  input=$1; shift
  for w in o n; do
    if [ $w = o ]; then cmd="node $sc/board-hook.mjs"; else cmd="$AB hook"; fi
    printf '%s' "$input" >"$T/in.json"
    run $w env TMPDIR="$T/tmp-$w" "$@" sh -c "$cmd <'$T/in.json'"
  done
  same "훅: $name" err
  # 한 번 알린 표시 파일도 같은 글자여야 Node판과 ab판이 서로 이어진다
  for f in "$T/tmp-o"/archi-board-hook-*; do
    [ -e "$f" ] || continue
    samefile "훅 표시 파일: $name" "$f" "$T/tmp-n/$(basename "$f")"
  done
}
J() { printf '{"session_id":"%s","tool_name":"Edit","tool_input":{"file_path":"%s"}}' "$1" "$2"; }
E="CLAUDE_PROJECT_DIR=$P"
hook_case '보드가 근거로 쓰는 파일' "$(J s1 "$P/src/core.js")" "$E"
hook_case '같은 세션 두 번째' "$(J s1 "$P/src/core.js")" "$E"
hook_case '다른 세션' "$(J s2 "$P/src/core.js")" "$E"
hook_case '같은 세션 다른 파일' "$(J s1 "$P/src/util.js")" "$E"
hook_case '안 쓰는 파일' "$(J s3 "$P/src/none.js")" "$E"
hook_case '프로젝트 밖' "$(J s3 /etc/hosts)" "$E"
hook_case '보드 자신' "$(J s3 "$P/docs/board/board-data.js")" "$E"
hook_case '보드 없는 프로젝트' "$(J s3 "$T/noboard/src/core.js")" "CLAUDE_PROJECT_DIR=$T/noboard"
hook_case '깨진 JSON' '{"session_id":"s4","tool_input":{"file_path":' "$E"
hook_case '빈 입력' '' "$E"
hook_case '한글 길' "$(J s5 "$P/src/한글 폴더/파일.js")" "$E"
hook_case '빈칸 · 따옴표 길' "$(printf '{"session_id":"s6","tool_input":{"file_path":"%s/two words/a \\"q\\".js"}}' "$P")" "$E"
hook_case 'tool_response만' "$(printf '{"session_id":"s7","tool_response":{"filePath":"%s/src/store.js"}}' "$P")" "$E"
hook_case '상대 길 · cwd로 뿌리' "$(printf '{"session_id":"s8","cwd":"%s","tool_input":{"file_path":"src/../src/core.js"}}' "$P")" "CLAUDE_PROJECT_DIR="
hook_case '세션 이름의 이상한 글자' "$(J 'a/b c..ㄱ' "$P/src/core.js")" "$E"
hook_case '세션이 숫자' '{"session_id":12.5,"tool_input":{"file_path":"src/core.js"}}' "$E"
hook_case '세션 없음' "$(printf '{"tool_input":{"file_path":"%s/src/core.js"}}' "$P")" "$E"
hook_case '빈 file_path' '{"session_id":"s9","tool_input":{"file_path":""}}' "$E"
hook_case 'JSON이 아닌 꼴(배열)' '[1,2]' "$E"
hook_case 'JSON 뒤 쓰레기' '{"session_id":"s9"} x' "$E"
hook_case '..로 시작하는 이름' "$(J s10 "$P/..hidden.js")" "$E"
# 표시 파일을 Node가 쓰고 ab가 읽는다(서로 이어지는지)
J s11 "$P/src/core.js" | env TMPDIR="$T/tmp-o" "CLAUDE_PROJECT_DIR=$P" node "$sc/board-hook.mjs" >/dev/null
out=$(J s11 "$P/src/core.js" | env TMPDIR="$T/tmp-o" "CLAUDE_PROJECT_DIR=$P" "$AB" hook)
if [ -z "$out" ]; then ok; else bad '훅: Node가 남긴 표시를 ab가 읽는다'; fi
J s12 "$P/src/core.js" | env TMPDIR="$T/tmp-o" "CLAUDE_PROJECT_DIR=$P" "$AB" hook >/dev/null
out=$(J s12 "$P/src/core.js" | env TMPDIR="$T/tmp-o" "CLAUDE_PROJECT_DIR=$P" node "$sc/board-hook.mjs")
if [ -z "$out" ]; then ok; else bad '훅: ab가 남긴 표시를 Node가 읽는다'; fi

########## 내보내기 · 가져오기 ##########
X=$T/x
mkdir -p "$X"
boards="$here/docs/board/board-data.js $here/examples/memo/board-data.js $*"
i=0
for b in $boards; do
  i=$((i + 1))
  for w in o n; do
    if [ $w = o ]; then run o node "$sc/export.mjs" "$b" --mermaid "$X/o$i.md" --archimate "$X/o$i.xml"
    else run n "$AB" export "$b" --mermaid "$X/n$i.md" --archimate "$X/n$i.xml"; fi
    sed "s#$X/$w$i#OUT#g" "$T/$w.out" >"$T/$w.out2" && mv "$T/$w.out2" "$T/$w.out"
  done
  same "내보내기 $i ($b)" err
  samefile "Mermaid $i" "$X/o$i.md" "$X/n$i.md"
  samefile "ArchiMate $i" "$X/o$i.xml" "$X/n$i.xml"
  for w in o n; do
    if [ $w = o ]; then run o node "$sc/import-archimate.mjs" "$X/o$i.xml" "$X/o$i.back.js"
    else run n "$AB" import "$X/o$i.xml" "$X/n$i.back.js"; fi
    sed "s#$X/$w$i#OUT#g" "$T/$w.out" >"$T/$w.out2" && mv "$T/$w.out2" "$T/$w.out"
  done
  same "가져오기 $i" err
  samefile "가져온 board-data $i" "$X/o$i.back.js" "$X/n$i.back.js"
  # 왕복 끝까지 — 가져온 파일을 다시 내보낸 것도 같다 (Node도 열쇠 차례가 바뀌어 처음 파일과는 다르다)
  node "$sc/export.mjs" "$X/o$i.back.js" --archimate "$X/o$i.rt.xml" --mermaid "$X/o$i.rt.md" >/dev/null
  "$AB" export "$X/n$i.back.js" --archimate "$X/n$i.rt.xml" --mermaid "$X/n$i.rt.md" >/dev/null
  samefile "왕복 $i ArchiMate (내보내기 → 가져오기 → 내보내기)" "$X/o$i.rt.xml" "$X/n$i.rt.xml"
  samefile "왕복 $i Mermaid" "$X/o$i.rt.md" "$X/n$i.rt.md"
done

# 한쪽만 · 인자 순서
for args in "--mermaid" "--archimate" "--mermaid --archimate"; do
  for w in o n; do
    set -- $args; f=$X/one-$w
    if [ $# = 1 ]; then a="$1 $f.$1"; else a="$1 $f.md $2 $f.xml"; fi
    if [ $w = o ]; then run o node "$sc/export.mjs" "$here/examples/memo/board-data.js" $a; else run n "$AB" export "$here/examples/memo/board-data.js" $a; fi
    sed "s#$X/one-$w#OUT#g" "$T/$w.out" >"$T/$w.out2" && mv "$T/$w.out2" "$T/$w.out"
  done
  same "내보내기 인자 $args" err
done

# 잘못된 입력 — 끝 번호와 (우리가 쓴 안내 글이면) 글까지
cat >"$X/edge.js" <<'EOF'
/* 갖가지 값 꼴 */ window.BOARD = {
  title: "줄\n바꿈 \"따옴표\" <&>", sub: `템플릿
줄`, 2: 'two', 1: [1.5, -0, 1e21, 0.000001, 1e-7, 123456789012345680000, 0x1F, 1_000, .5, 5., NaN, Infinity, -Infinity, undefined, null, true],
  'a-b': {'': 0, z: {}, y: []}, esc: '\x41B\u{1F600}\t\v\f\b\0   \7',
  frames: [{id: 'f1', title: ''}],
  lanes: {u: ['사람; #1'], s: ['서버']},
  elements: [
    {f: 'f1', id: 'e1', t: 'acomp', n: '하나 "1"', d: '설명 <b>', s: 'done', c: 'a.js', see: 'o1', 0: 'zero', more: {x: [1, {y: undefined}]}},
    ['f2', 'e-2', 'bactor', '둘\r\n둘', '', 'todo', '', {ch: '바뀜', 10: 'ten'}],
    {f: 3, id: 7, t: 'goal', n: ['배', '열']}
  ],
  relations: [['e1', 'e-2', 'serving'], ['e1', 7, 'zzz'], {a: 'e1', b: 'e-2', k: 'flow'}, ['e1', 'nope', 'flow']],
  usecases: [{id: 'uc', t: '쓰기; #', steps: [['u', 's', '보낸다', '글', {alt: '아니면; #'}], ['s', 'u', '', '', {r: 1}], ['x', 'u', 0, 'z']]}, {id: 'none', steps: []}]
};
EOF
printf '// 값 없음\n' >"$X/empty.js"
printf 'window.BOARD = {a: 1,\n' >"$X/broken.js"
printf 'window.BOARD = null;\n' >"$X/null.js"
printf "window.BOARD = {elements: [{f: 'a', id: 'x', t: 'unknown_type', n: 'x'}]};\n" >"$X/badtype.js"
for c in "edge.js:err" "empty.js:err" "broken.js" "null.js:err" "badtype.js" "missing.js"; do
  f=${c%%:*}; e=; case $c in *:err) e=err ;; esac
  for w in o n; do
    if [ $w = o ]; then run o node "$sc/export.mjs" "$X/$f" --mermaid "$X/c-$w.md" --archimate "$X/c-$w.xml"
    else run n "$AB" export "$X/$f" --mermaid "$X/c-$w.md" --archimate "$X/c-$w.xml"; fi
    sed "s#$X/c-$w#OUT#g" "$T/$w.out" >"$T/$w.out2" && mv "$T/$w.out2" "$T/$w.out"
  done
  same "내보내기 $f" $e
  samefile "내보내기 $f Mermaid" "$X/c-o.md" "$X/c-n.md"
  samefile "내보내기 $f ArchiMate" "$X/c-o.xml" "$X/c-n.xml"
  rm -f "$X"/c-*.md "$X"/c-*.xml
done
# edge.js를 거꾸로 가져오기까지
node "$sc/export.mjs" "$X/edge.js" --archimate "$X/edge.xml" >/dev/null 2>&1
run o node "$sc/import-archimate.mjs" "$X/edge.xml" "$X/edge-o.js"; run n "$AB" import "$X/edge.xml" "$X/edge-n.js"
sed "s#edge-[on]#OUT#" "$T/o.out" >"$T/o.out2"; mv "$T/o.out2" "$T/o.out"; sed "s#edge-[on]#OUT#" "$T/n.out" >"$T/n.out2"; mv "$T/n.out2" "$T/n.out"
same "가져오기 edge" err
samefile "가져오기 edge 파일" "$X/edge-o.js" "$X/edge-n.js"

# 다른 도구가 만든 ArchiMate — 창이 없고, 모르는 종류 · 깨진 fields · 같은 id가 있다
cat >"$X/foreign.xml" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<model xmlns="http://www.opengroup.org/xsd/archimate/3.0/" identifier="m1">
  <name xml:lang="en">Other &amp; tool</name>
  <elements>
    <element identifier="id-a.1" xsi:type="BusinessActor"><name xml:lang="en">  Clerk &lt;x&gt;  </name><documentation>doc &apos;q&apos;</documentation></element>
    <element identifier="a-1" xsi:type="ApplicationComponent">
      <name>App</name>
      <properties><property propertyDefinitionRef="p9"><value>{"see":"o1", "0": 1, "n": "덮어씀"}</value></property></properties>
    </element>
    <element identifier="z" xsi:type="Gizmo"><name>?</name></element>
    <element identifier="b" xsi:type="Goal"><properties><property propertyDefinitionRef="p9"><value>{broken</value></property></properties></element>
    <element identifier="c"   class="x" xsi:type="Node" other="1"><name></name></element>
  </elements>
  <relationships>
    <relationship identifier="r1" source="id-a.1" target="a-1" xsi:type="Serving"/>
    <relationship identifier="r2"  source="a-1"  target="b" xsi:type="Nope"/>
    <relationship identifier="r3" source="a-1" target="missing" xsi:type="Flow"/>
  </relationships>
  <propertyDefinitions><propertyDefinition identifier="p9" type="string"><name>archi-board.fields</name></propertyDefinition></propertyDefinitions>
</model>
EOF
printf '<model><name>bad extra</name><properties><property propertyDefinitionRef="p1"><value>[1, 2, "x"]</value></property></properties><elements></elements><propertyDefinitions><propertyDefinition identifier="p1"><name>archi-board.extra</name></propertyDefinition></propertyDefinitions></model>' >"$X/arrextra.xml"
printf '<model>no elements</model>' >"$X/noel.xml"
# id에 못 쓰는 글자 — 속성에 담겨 온 칸까지 같은 글자로 바뀐다 (한글 · 줄표는 그대로, 겹치면 밑줄을 더한다)
cat >"$X/oddid.xml" <<'EOF'
<model><name>odd</name><properties><property propertyDefinitionRef="p1"><value>{"texts":{"en":"x.js"},"chunks":{"v":1,"dir":"x","of":{}},"arrange":[[["a","b","f &lt;1&gt;"]]],"rowNames":{"a b":"a b"},"flows":[["a b","a b","a b"]],"usecases":[{"id":"u 1","s":"a b","f":"f &lt;1&gt;","steps":[["é q","é q","a b"]]}],"dataMap":{"data":[{"id":"d 1","w":[["a b","a b"]]}]},"frames":[{"id":"f &lt;1&gt;","title":"f &lt;1&gt;"},{"id":"f__1_"},{"id":["배","열 😀"]},{"id":7}],"objectMap":{"objects":{"a b":{"name":"x"},"가-나":{"id":"a b"}},"packages":[{"ids":["a b","가-나"]}]},"images":{"a b":"a b","그림 길.png":"p"},"lanes":{"é q":["x","a b"]}}</value></property></properties><elements>
<element identifier="id-가-나 😀" xsi:type="Goal"><name>1</name><properties><property propertyDefinitionRef="p2"><value>{"id":"&lt;b&gt;","see":"a b","parts":[{"id":"p &amp; q"}]}</value></property><property propertyDefinitionRef="p3"><value>f &lt;1&gt;</value></property></properties></element>
</elements><propertyDefinitions><propertyDefinition identifier="p1"><name>archi-board.extra</name></propertyDefinition><propertyDefinition identifier="p2"><name>archi-board.fields</name></propertyDefinition><propertyDefinition identifier="p3"><name>archi-board.frame</name></propertyDefinition></propertyDefinitions></model>
EOF
# 상태 이름 — 다섯 칸의 글만 남는다
st() { printf '<model><name>states</name><properties><property propertyDefinitionRef="p1"><value>{"states":%s,"sub":"x"}</value></property></properties><elements></elements><propertyDefinitions><propertyDefinition identifier="p1"><name>archi-board.extra</name></propertyDefinition></propertyDefinitions></model>' "$2" >"$X/$1.xml"; }
st st-mix '{"todo":"R&amp;amp;D","done":"&lt;b&gt;x","part":["a"],"cand":"","other":"y","1":"z"}'
st st-ok '{"todo":"없음","done":"있음"}'
st st-list '["a"]'
st st-null 'null'
st st-text '"a"'
for f in foreign.xml oddid.xml st-mix.xml st-ok.xml st-list.xml st-null.xml st-text.xml arrextra.xml noel.xml missing.xml; do
  run o node "$sc/import-archimate.mjs" "$X/$f" "$X/i-o.js"; run n "$AB" import "$X/$f" "$X/i-n.js"
  sed "s#i-[on]\.js#OUT#" "$T/o.out" >"$T/o.out2"; mv "$T/o.out2" "$T/o.out"; sed "s#i-[on]\.js#OUT#" "$T/n.out" >"$T/n.out2"; mv "$T/n.out2" "$T/n.out"
  case $f in missing.xml) same "가져오기 $f" ;; *) same "가져오기 $f" err ;; esac
  samefile "가져오기 $f 파일" "$X/i-o.js" "$X/i-n.js"
  rm -f "$X"/i-*.js
done

# 빠진 인자 — 쓰는 법 글과 끝 번호 2
for a in "" "$X/edge.js" "--mermaid $X/u.md" "$X/edge.js --mermaid"; do
  run o node "$sc/export.mjs" $a; run n "$AB" export $a
  same "내보내기 빠진 인자 [$a]" err
done
for a in "" "$X/foreign.xml"; do
  run o node "$sc/import-archimate.mjs" $a; run n "$AB" import $a
  same "가져오기 빠진 인자 [$a]" err
done


########## 묶기 · 꺼내기 ##########
# 옛 node inline.mjs · unpack.mjs와 새 ab inline · ab unpack이 같은 html · 같은 꺼낸 파일 · 같은 글을 내는지
Y=$T/y
mkdir -p "$Y"
# 결과 글에 든 나갈 길(<앞>-o · <앞>-n)을 OUT으로 바꾼다
fix() { for w in o n; do sed "s#$1-$w#OUT#g" "$T/$w.out" >"$T/$w.out2" && mv "$T/$w.out2" "$T/$w.out"; done; }
# 두 폴더의 파일 이름과 바이트가 모두 같은지
samedir() {
  if [ "$(cd "$2" 2>/dev/null && ls -A)" != "$(cd "$3" 2>/dev/null && ls -A)" ]; then bad "$1 — 파일 목록"; echo "  옛: $(ls -A "$2" 2>&1 | tr '\n' ' ')"; echo "  새: $(ls -A "$3" 2>&1 | tr '\n' ' ')"; return; fi
  for f in $(cd "$2" 2>/dev/null && ls -A); do
    if ! cmp -s "$2/$f" "$3/$f"; then bad "$1 — $f"; return; fi
  done
  ok
}
# pack 이름 묶음폴더 [더 인자] — 묶기 → 꺼내기 → 다시 묶기를 옛것 · 새것으로 따로 돌려 견준다
pack() {
  name=$1; d=$2; p=$Y/$3
  run o node "$sc/inline.mjs" "$d" "$p.b-o.html"; run n "$AB" inline "$d" "$p.b-n.html"; fix "$p.b"
  same "묶기: $name" err
  samefile "묶은 html: $name" "$p.b-o.html" "$p.b-n.html"
  run o node "$sc/unpack.mjs" "$p.b-o.html" "$p.u-o"; run n "$AB" unpack "$p.b-n.html" "$p.u-n"; fix "$p.u"
  same "꺼내기: $name" err
  samedir "꺼낸 폴더: $name" "$p.u-o" "$p.u-n"
  run o node "$sc/inline.mjs" "$p.u-o" "$p.r-o.html"; run n "$AB" inline "$p.u-n" "$p.r-n.html"; fix "$p.r"
  same "다시 묶기: $name" err
  samefile "다시 묶은 html: $name" "$p.r-o.html" "$p.r-n.html"
}
i=0
for b in $boards; do
  i=$((i + 1))
  pack "보드 $i ($(dirname "$b"))" "$(dirname "$b")" "board$i"
done

# 갖가지 꼴이 든 보드 — 한글 · 빈칸 길, 사진(대소문자 · 빈 파일 · 폴더 밖 · 없는 것 · 주소), 글 표, 다이어그램, 머리 주석
S="$T/한글 폴더/빈 칸 보드"
mkdir -p "$S/img/한 칸"
printf 'x' >"$S/img/a.png"; printf 'xy' >"$S/img/b.JPG"; printf 'xyz' >"$S/img/c.jpeg"; : >"$S/img/e.GIF"
printf '<svg xmlns="http://www.w3.org/2000/svg"><text>한</text></svg>\n' >"$S/img/d.svg"
printf '\000\001\377\376\200 webp' >"$S/img/한 칸/사진 1.webp"
printf 'out' >"$T/한글 폴더/outside.png"
cat >"$S/board-data.js" <<'EOF'
// 시험 보드 — "title"은 첫 것을 쓴다
window.BOARD = {
  format: 1, lang: 'en', "title": 'A <b> & 보드', subtitle: "두 번째",
  texts: {en: 'board-text.en.js', ko: ['t.ko.js', 'board-text.en.js', 'missing.js', '../up.js', 'a b.js'], 2: 'two.js', n: 5, x: null},
  pics: ['img/a.png', "img/b.JPG", 'img/c.jpeg', 'img/d.svg', 'img/한 칸/사진 1.webp', 'img/none.png', '../outside.png',
         'https://x.y/z.png', 'data:image/png;base64,AA', 'DATA:x.png', '//cdn/x.gif', 'img/e.GIF', 'img/../img/a.png', '.png'],
  mix: "x 'img/a.png' y", // 'img/a
  // .png' 줄을 넘는 길은 안 바꾼다
  html: '</script><SCRIPT></Script >',
  diagrams: [{id: 'd1'}]
};
EOF
printf "\n// 깨진 글자 \377 끝\n\n\t \n" >>"$S/board-data.js"
printf 'window.BOARD_TEXT = {"a": "</script>"};\n\n' >"$S/board-text.en.js"
printf 'window.T = 1;   \n' >"$S/t.ko.js"; printf '2\n' >"$S/two.js"; printf 'up\n' >"$T/한글 폴더/up.js"; printf 'no\n' >"$S/a b.js"
printf 'window.DIAGRAMS = [{a: "</script>"}];\n\n\n' >"$S/diagrams.js"
printf '<!-- 머리 하나 -->\n<!-- 둘\n줄 -->\n\n\n' >"$S/head.html"
pack '갖가지 꼴 · 한글 · 빈칸 길' "$S" mixed

# 나갈 파일을 주지 않으면 보드 폴더 안 board.single.html — 상대 길 · 끝의 / · ..도 Node처럼 줄인다
for d in "$S" "./한글 폴더/빈 칸 보드/" "한글 폴더/../한글 폴더/빈 칸 보드" "한글 폴더//빈 칸 보드/."; do
  for w in o n; do
    if [ $w = o ]; then run o sh -c "cd '$T' && node '$sc/inline.mjs' '$d'"; else run n sh -c "cd '$T' && '$AB' inline '$d'"; fi
    mv "$S/board.single.html" "$Y/def-$w.html" 2>/dev/null
  done
  same "묶기 기본 자리 [$d]" err
  samefile "묶기 기본 자리 html [$d]" "$Y/def-o.html" "$Y/def-n.html"
  rm -f "$Y"/def-*.html
done
for d in "./u-x/" "u-y/../u-y/."; do
  for w in o n; do
    if [ $w = o ]; then run o sh -c "cd '$Y' && node '$sc/unpack.mjs' '$Y/mixed.b-o.html' '$d'"; else run n sh -c "cd '$Y' && '$AB' unpack '$Y/mixed.b-o.html' '$d'"; fi
  done
  same "꺼내기 상대 길 [$d]" err
done

# 작은 보드들 — 사진 없음 · 제목 없음 · JSON 꼴 · 다이어그램 칸만 · 깨진 입력 · null · 큰 사진
mk() { mkdir -p "$Y/$1"; printf '%s\n' "$2" >"$Y/$1/board-data.js"; }
mk plain "window.BOARD = {title: '사진 없는 보드', elements: []};"
mk notitle "window.BOARD = {elements: [{id: 'a', n: 'b'}]};"
mk json '// JSON 꼴
window.BOARD = {"format": 1, "title": "제목", "lang": "en", "texts": {"en": "board-text.en.js"}};'
mk diakey "window.BOARD = {title: 'd', 'diagrams' : []};"
mk diakey2 "window.BOARD = {title: 'd', xdiagrams: 1, diagrams_x: 2};"
mk broken "window.BOARD = {title: '깨짐', elements: [
"
mk nullb "window.BOARD = null;"
mk strb "window.BOARD = 'en';"
mk twice "window.BOARD = {lang: 'en'}; window.BOARD = {title: '둘째'};"
mk texttype "window.BOARD = {texts: 'board-text.en.js', lang: 'ko'};"
printf 'x\n' >"$Y/texttype/board-text.en.js"
mk big "window.BOARD = {title: 'big', pic: 'big.png'};"
head -c 6815744 /dev/zero >"$Y/big/big.png"
for c in plain notitle json diakey diakey2 broken nullb strb twice texttype big; do
  run o node "$sc/inline.mjs" "$Y/$c" "$Y/$c-o.html"; run n "$AB" inline "$Y/$c" "$Y/$c-n.html"; fix "$Y/$c"
  same "묶기: $c" err
  samefile "묶은 html: $c" "$Y/$c-o.html" "$Y/$c-n.html"
done

# Node가 멈추는 곳 — 끝 번호만 같으면 된다(Node는 스택을 낸다). 결과 파일은 둘 다 없어야 한다
mk nested "window.BOARD = {texts: {en: [['two.js']]}};"
printf '2\n' >"$Y/nested/two.js"
mk dirpic "window.BOARD = {p: 'sub.png'};"
mkdir -p "$Y/dirpic/sub.png"
mkdir -p "$Y/nodata"
for c in nested dirpic nodata missing; do
  run o node "$sc/inline.mjs" "$Y/$c" "$Y/$c-o.html"; run n "$AB" inline "$Y/$c" "$Y/$c-n.html"
  same "묶기가 멈춤: $c"
  samefile "묶기가 멈춤 파일: $c" "$Y/$c-o.html" "$Y/$c-n.html"
done
run o node "$sc/inline.mjs" "$Y/plain" "$Y/no/such/dir/o.html"; run n "$AB" inline "$Y/plain" "$Y/no/such/dir/n.html"
same "묶기: 나갈 폴더가 없다"

# 식이 든 보드에서 lang · texts를 값으로 읽을 수 없으면 ab는 다르게 묶지 않고 1로 멈춰 Node에게 넘긴다(SKILL.md의 차례)
mk expr "window.BOARD = {title: '식', lang: ['e', 'n'].join(''), texts: {en: 'board-text.en.js'}};"
printf 'x\n' >"$Y/expr/board-text.en.js"
run n "$AB" inline "$Y/expr" "$Y/expr-n.html"
if [ "$(cat "$T/n.code")" = 1 ] && [ ! -e "$Y/expr-n.html" ] && grep -q 'node inline.mjs' "$T/n.err"; then ok; else bad "묶기: 식이 든 보드는 ab가 멈추고 Node를 가리킨다"; fi
node "$sc/inline.mjs" "$Y/expr" "$Y/expr-o.html" >/dev/null
"$AB" inline "$Y/expr" "$Y/expr-n.html" 2>/dev/null || node "$sc/inline.mjs" "$Y/expr" "$Y/expr-n.html" >/dev/null
samefile "묶기: 식이 든 보드 — ab가 멈춘 뒤 Node로 묶은 것" "$Y/expr-o.html" "$Y/expr-n.html"

# 꺼내기 — 손으로 쓴 묶음 (머리 주석 · <script> 꼴 · 글 표 이름 · 같은 이름 둘 · \r\n)
cat >"$Y/hand.html" <<'EOF'
<!doctype html><html><head><title>t</title>
<!-- 머리 하나 -->
<!-- 둘
줄 --><!---->
<style>x</style><!-- style 뒤라 안 셈 --></head><body>
<script src="x.js"></script>
<script>/*@board-text.en.js*/ window.BOARD = 1</script>
<script>window.BOARD	= {a: '<\/script>', b: '<\/SCRIPT', c: '<\/Script'};
</script>
<script>/*@diagrams.js*/
d = 1 <\/script>
</script>
<script>
  /*@board-text.en.js*/x=1</script>
<script>/*@board-text.en.js*/
x=2
</script>
<script>/*@..js*/z</script>
<script>/*@a b.js*/nope</script>
<script>/*@x.js */nope</script>
<script>/*@한.js*/nope</script>
<script>
window.BOARD = 'second'</script>
</title><!-- 둘째 title 뒤 -->
EOF
printf '<html><head><title>x</title><!-- a -->\r\n<style></style></head><body><script>\r\nwindow.BOARD = {};\r\n</script><script>/*@diagrams.js*/\r\nd\r\n</script></body></html>' >"$Y/crlf.html"
printf '<html><body><script>window.BOARD = {}</script>\n' >"$Y/notitle.html"
printf '<html><title>x</title><!-- a --><body><script>window.BOARD == 1</script><script>a<script>window.BOARD=2</script>' >"$Y/odd.html"
printf '<html><body><script>/*@a.js*/window.BOARD = {}</script><script>window.BOARD = {}' >"$Y/none.html"
printf '<html><body><script>\n' >"$Y/open.html"
for c in hand crlf notitle odd; do
  run o node "$sc/unpack.mjs" "$Y/$c.html" "$Y/$c.u-o"; run n "$AB" unpack "$Y/$c.html" "$Y/$c.u-n"; fix "$Y/$c.u"
  same "꺼내기: $c" err
  samedir "꺼낸 폴더: $c" "$Y/$c.u-o" "$Y/$c.u-n"
done
for c in none open; do
  run o node "$sc/unpack.mjs" "$Y/$c.html" "$Y/$c.u-o"; run n "$AB" unpack "$Y/$c.html" "$Y/$c.u-n"
  same "꺼내기 BOARD 없음: $c" err
done
run o node "$sc/unpack.mjs" "$Y/missing.html" "$Y/m.u-o"; run n "$AB" unpack "$Y/missing.html" "$Y/m.u-n"
same "꺼내기: 없는 파일"
printf 'file' >"$Y/isfile"
run o node "$sc/unpack.mjs" "$Y/hand.html" "$Y/isfile"; run n "$AB" unpack "$Y/hand.html" "$Y/isfile"
same "꺼내기: 나갈 자리가 파일"

# 빠진 인자 — 쓰는 법 글과 끝 번호 2
for a in "" "$Y/plain"; do
  run o node "$sc/unpack.mjs" $a; run n "$AB" unpack $a
  same "꺼내기 빠진 인자 [$a]" err
done
run o node "$sc/inline.mjs"; run n "$AB" inline
same "묶기 빠진 인자" err
run o node "$sc/inline.mjs" ""; run n "$AB" inline ""
same "묶기 빈 인자" err

# 상태 이름 점검 — ab check와 check.mjs가 같은 줄을 낸다
for v in '{done: "<b>", part: ["a"], todo: "R&D", other: "x"}' '["a"]' '{done: "있음"}'; do
  printf 'window.BOARD = {states: %s};' "$v" >"$Y/states.js"
  node "$sc/check.mjs" "$Y/states.js" 2>&1 | grep -o 'states.*' | sort >"$Y/st-o"; "$AB" check "$Y/states.js" 2>&1 | grep -o 'states.*' | sort >"$Y/st-n"
  samefile "상태 이름 점검 $v" "$Y/st-o" "$Y/st-n"
done
[ "$(grep -c . "$Y/st-n")" = 0 ] && ok || bad "상태 이름 점검: 맞는 이름은 알리지 않는다"

# 엔진 자리를 주면(--engine) 그 엔진으로 묶는다 — 플러그인의 엔진이 ab보다 새것일 때
E2=$T/plug
mkdir -p "$E2/skills/archi-board/scripts" "$E2/engine/v1"
cp "$sc/inline.mjs" "$sc/lib-inline-images.mjs" "$E2/skills/archi-board/scripts/"
for f in board.css board.js diagram.js; do { cat "$here/engine/v1/$f"; printf '\n/* 새 엔진 %s */\n' "$f"; } >"$E2/engine/v1/$f"; done
run o node "$E2/skills/archi-board/scripts/inline.mjs" "$S" "$Y/eng-o.html"; run n "$AB" inline "$S" "$Y/eng-n.html" --engine "$E2/engine/v1"; fix "$Y/eng"
same "묶기 --engine" err
samefile "묶기 --engine html" "$Y/eng-o.html" "$Y/eng-n.html"

echo "같다 $pass · 다르다 $fail"
[ "$fail" = 0 ]
