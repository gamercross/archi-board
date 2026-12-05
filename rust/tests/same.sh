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
T=$(mktemp -d "${TMPDIR:-/tmp}/ab-same.XXXXXX")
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
for f in foreign.xml arrextra.xml noel.xml missing.xml; do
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

echo "같다 $pass · 다르다 $fail"
[ "$fail" = 0 ]
