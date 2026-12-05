#!/bin/sh
# hooks/hooks.json의 명령이 어느 길로든 일을 막지 않는지 본다.
#   우리 자리(~/.archi-board/bin/ab)에 잘 도는 ab가 있으면 그것, 없거나 망가졌으면 Node 훅, Node도 없으면 조용히 끝.
#   PATH의 ab(맥의 ApacheBench /usr/sbin/ab 등)는 부르지 않는다.
# 쓰는 법: sh rust/tests/hookcmd.sh [ab 실행 파일]
# 시험은 모두 임시 HOME에서 한다. 진짜 홈 폴더는 건드리지 않는다.
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
T=$(mktemp -d "${TMPDIR:-/tmp}/ab-hookcmd.XXXXXX")
trap 'rm -rf "$T"' EXIT
NODE=$(command -v node)
pass=0
fail=0
ok() { pass=$((pass + 1)); }
bad() { fail=$((fail + 1)); echo "틀림 · $1"; }

# hooks.json에서 명령 글을 꺼낸다 (node가 있으면 node, 없으면 jq)
if [ -n "$NODE" ]; then
  CMD=$("$NODE" -e "process.stdout.write(JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).hooks.PostToolUse[0].hooks[0].command)" "$here/hooks/hooks.json")
else
  CMD=$(jq -r '.hooks.PostToolUse[0].hooks[0].command' "$here/hooks/hooks.json")
fi
case $CMD in *'command -v ab'* | *'which ab'*) bad '명령이 PATH에서 ab를 찾는다' ;; *) ok ;; esac
case $CMD in *curl* | *wget* | *get-ab*) bad '훅이 무엇을 내려받으려 한다' ;; *) ok ;; esac

# 같은 보드 · 같은 파일로 부를 입력 — 매번 다른 세션이라 늘 알림이 나와야 한다
n=0
input() { n=$((n + 1)); printf '{"session_id":"hc%s-%s","tool_name":"Edit","tool_input":{"file_path":"%s/skills/archi-board/scripts/check.mjs"}}' "$$" "$n" "$here"; }
mkdir -p "$T/tmp-ref" "$T/bin-node" "$T/bin-fakeab"
expect=$(input | env TMPDIR="$T/tmp-ref" CLAUDE_PROJECT_DIR="$here" "$NODE" "$here/skills/archi-board/scripts/board-hook.mjs")
[ -n "$expect" ] || { echo "기준 출력이 비었다 — node 훅이 돌지 않는다"; exit 1; }
ln -s "$NODE" "$T/bin-node/node"
# PATH 맨 앞에 가짜 ab를 둔다 — 불리면 표시 파일을 남긴다(ApacheBench 대신)
printf '#!/bin/sh\ntouch "%s/path-ab-called"\nexit 0\n' "$T" >"$T/bin-fakeab/ab"
chmod +x "$T/bin-fakeab/ab"

# 한 경우: 이름 · 우리 자리에 놓을 것(none|real|fail|noexec|foreign|dir) · node 있나(yes|no) · 기대(node|ab|empty)
case_run() {
  name=$1 kind=$2 withnode=$3 want=$4 shell=${5:-sh}
  H=$T/home-$name
  rm -rf "$H"
  mkdir -p "$H/.archi-board/bin" "$H/tmp"
  dst=$H/.archi-board/bin/ab
  case $kind in
    none) ;;
    real) cp "$AB" "$dst" ;;
    fail) printf '#!/bin/sh\necho 부서진 ab >&2\nexit 3\n' >"$dst"; chmod +x "$dst" ;;
    printfail) printf '#!/bin/sh\nprintf "{garbage"\nexit 1\n' >"$dst"; chmod +x "$dst" ;;
    noexec) cp "$AB" "$dst"; chmod 644 "$dst" ;;
    foreign)
      # 다른 컴퓨터용 실행 파일 — 맥에서는 리눅스(ELF), 리눅스에서는 맥(Mach-O)의 머리
      if [ "$(uname)" = Darwin ]; then printf '\177ELF\002\001\001\000\000\000\000\000\000\000\000\000\002\000\076\000' >"$dst"
      else printf '\317\372\355\376\014\000\000\001\000\000\000\000\002\000\000\000' >"$dst"; fi
      head -c 4096 /dev/zero >>"$dst"; chmod +x "$dst" ;;
    dir) rmdir "$H/.archi-board/bin" 2>/dev/null; mkdir -p "$dst" ;;
  esac
  if [ "$withnode" = yes ]; then P="$T/bin-fakeab:$T/bin-node:/usr/sbin:/usr/bin:/bin"; else P="$T/bin-fakeab:/usr/sbin:/usr/bin:/bin"; fi
  rm -f "$T/path-ab-called"
  out=$(input | env -i HOME="$H" PATH="$P" TMPDIR="$H/tmp" CLAUDE_PROJECT_DIR="$here" CLAUDE_PLUGIN_ROOT="$here" "$shell" -c "$CMD" 2>"$T/err")
  code=$?
  [ "$code" = 0 ] || { bad "$name — 끝 번호 $code"; return; }
  [ -e "$T/path-ab-called" ] && { bad "$name — PATH의 ab를 불렀다"; return; }
  case $want in
    empty) [ -z "$out" ] || { bad "$name — 조용해야 하는데 글이 나왔다: $out"; return; } ;;
    *) [ "$out" = "$expect" ] || { bad "$name — 기대와 다른 출력: $(printf '%s' "$out" | head -c 200)"; return; } ;;
  esac
  # 어느 길로 왔는지: ab 길이면 node 없이도, node 길이면 표시 파일이 같다 — 둘 다 같은 글이라 길은 node 유무로 가린다
  ok
}

case_run 'ab 없음 → node' none yes node
case_run '진짜 ab' real yes ab
case_run 'node 없이 진짜 ab' real no ab
case_run '늘 실패하는 ab → node' fail yes node
case_run '글을 내고 실패하는 ab → node 글만' printfail yes node
case_run '실행 권한 없는 ab → node' noexec yes node
case_run '다른 컴퓨터용 ab → node' foreign yes node
case_run 'ab 자리가 폴더 → node' dir yes node
case_run 'ab도 node도 없음 → 조용히' none no empty
case_run '망가진 ab, node 없음 → 조용히' fail no empty
if command -v bash >/dev/null 2>&1; then
  case_run 'bash로: 진짜 ab' real no ab bash
  case_run 'bash로: 실행 권한 없는 ab' noexec yes node bash
fi
# 빈 입력 · 깨진 입력 — 어느 길이든 조용히 0
for kind in real none; do
  H=$T/home-x-$kind; mkdir -p "$H/.archi-board/bin" "$H/tmp"; [ $kind = real ] && cp "$AB" "$H/.archi-board/bin/ab"
  for in in '' '{broken'; do
    out=$(printf '%s' "$in" | env -i HOME="$H" PATH="$T/bin-node:/usr/bin:/bin" TMPDIR="$H/tmp" CLAUDE_PROJECT_DIR="$here" CLAUDE_PLUGIN_ROOT="$here" sh -c "$CMD" 2>/dev/null)
    code=$?
    if [ "$code" = 0 ] && [ -z "$out" ]; then ok; else bad "입력 [$in] ($kind) — $code · $out"; fi
  done
done

echo "맞다 $pass · 틀리다 $fail"
[ "$fail" = 0 ]
