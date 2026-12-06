#!/bin/sh
# SKILL.md의 묶기 · 꺼내기 차례가 어느 길로든 같은 파일을 내는지 본다.
#   우리 자리(~/.archi-board/bin/ab)에 잘 도는 ab가 있으면 그것, 없거나 망가졌거나 0이 아닌 번호로 끝나면 node 명령.
#   PATH의 ab(맥의 ApacheBench /usr/sbin/ab 등)는 부르지 않는다.
# 쓰는 법: sh rust/tests/packcmd.sh [ab 실행 파일]
# 시험은 모두 임시 HOME에서 한다. 진짜 홈 폴더는 건드리지 않는다.
set -u
here=$(cd "$(dirname "$0")/../.." && pwd)
AB=${1:-$here/rust/target/release/ab}
case $AB in /*) ;; *) AB=$PWD/$AB ;; esac
tmp=${TMPDIR:-/tmp}
T=$(mktemp -d "${tmp%/}/ab-packcmd.XXXXXX")
trap 'rm -rf "$T"' EXIT
NODE=$(command -v node)
SKILL=$here/skills/archi-board
pass=0
fail=0
ok() { pass=$((pass + 1)); }
bad() { fail=$((fail + 1)); echo "틀림 · $1"; }

# SKILL.md가 우리 자리의 절대 길과 --engine을 쓰고, PATH의 ab를 부르라고 하지 않는지
grep -q '`~/.archi-board/bin/ab inline <자리> --engine <이 스킬 폴더>/../../engine/v1`' "$SKILL/SKILL.md" && ok || bad 'SKILL.md에 ab inline 줄이 없다'
grep -q '`~/.archi-board/bin/ab unpack <묶은 html> <자리>`' "$SKILL/SKILL.md" && ok || bad 'SKILL.md에 ab unpack 줄이 없다'
if grep -E '(^|[^/])`ab (inline|unpack)' "$SKILL/SKILL.md" >/dev/null; then bad 'SKILL.md가 길 없이 ab를 부른다'; else ok; fi

# SKILL.md의 차례 그대로: 우리 자리의 ab가 실행 파일이고 0으로 끝나면 끝, 아니면 node
cat >"$T/run.sh" <<'EOF'
cmd=$1; shift
ab="$HOME/.archi-board/bin/ab"
if [ "$cmd" = inline ]; then
  if [ -f "$ab" ] && [ -x "$ab" ] && "$ab" inline "$1" "$2" --engine "$SKILL/../../engine/v1"; then exit 0; fi
  node "$SKILL/scripts/inline.mjs" "$1" "$2"
else
  if [ -f "$ab" ] && [ -x "$ab" ] && "$ab" unpack "$1" "$2"; then exit 0; fi
  node "$SKILL/scripts/unpack.mjs" "$1" "$2"
fi
EOF

# 기준: node로 묶고 꺼낸 것
"$NODE" "$SKILL/scripts/inline.mjs" "$here/docs/board" "$T/ref.html" >/dev/null || { echo "기준 묶기가 돌지 않는다"; exit 1; }
"$NODE" "$SKILL/scripts/unpack.mjs" "$T/ref.html" "$T/ref" >/dev/null || { echo "기준 꺼내기가 돌지 않는다"; exit 1; }
mkdir -p "$T/bin-node" "$T/bin-fakeab"
ln -s "$NODE" "$T/bin-node/node"
# PATH 맨 앞에 가짜 ab를 둔다 — 불리면 표시 파일을 남긴다(ApacheBench 대신)
printf '#!/bin/sh\ntouch "%s/path-ab-called"\nexit 0\n' "$T" >"$T/bin-fakeab/ab"
chmod +x "$T/bin-fakeab/ab"

# 한 경우: 이름 · 우리 자리에 놓을 것(none|real|fail|garbage|noexec|foreign|dir) · node 있나(yes|no)
case_run() {
  name=$1 kind=$2 withnode=$3
  H=$T/home-$name
  rm -rf "$H"
  mkdir -p "$H/.archi-board/bin"
  dst=$H/.archi-board/bin/ab
  case $kind in
    none) ;;
    real) cp "$AB" "$dst" ;;
    fail) printf '#!/bin/sh\necho 부서진 ab >&2\nexit 3\n' >"$dst"; chmod +x "$dst" ;;
    # 나갈 자리에 쓰레기를 남기고 실패 — node가 덮어써야 한다
    garbage) printf '#!/bin/sh\nif [ "$1" = inline ]; then printf garbage >"$3"; else mkdir -p "$3"; printf garbage >"$3/board-data.js"; fi\nexit 1\n' >"$dst"; chmod +x "$dst" ;;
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
  env -i HOME="$H" PATH="$P" SKILL="$SKILL" sh "$T/run.sh" inline "$here/docs/board" "$H/out.html" >"$T/out" 2>"$T/err"
  c1=$?
  env -i HOME="$H" PATH="$P" SKILL="$SKILL" sh "$T/run.sh" unpack "$H/out.html" "$H/back" >>"$T/out" 2>>"$T/err"
  c2=$?
  [ "$c1$c2" = 00 ] || { bad "$name — 끝 번호 $c1 · $c2: $(head -c 200 "$T/err")"; return; }
  [ -e "$T/path-ab-called" ] && { bad "$name — PATH의 ab를 불렀다"; return; }
  cmp -s "$T/ref.html" "$H/out.html" || { bad "$name — 묶은 html이 node와 다르다"; return; }
  for f in $(ls "$T/ref"); do cmp -s "$T/ref/$f" "$H/back/$f" || { bad "$name — 꺼낸 $f가 node와 다르다"; return; }; done
  [ "$(ls "$T/ref")" = "$(ls "$H/back")" ] || { bad "$name — 꺼낸 파일 목록이 다르다"; return; }
  ok
}

case_run 'ab 없음 → node' none yes
case_run '진짜 ab' real yes
case_run 'node 없이 진짜 ab' real no
case_run '늘 실패하는 ab → node' fail yes
case_run '쓰레기를 남기고 실패하는 ab → node' garbage yes
case_run '실행 권한 없는 ab → node' noexec yes
case_run '다른 컴퓨터용 ab → node' foreign yes
case_run 'ab 자리가 폴더 → node' dir yes

# 이 맥(또는 이 컴퓨터)에 ApacheBench가 있으면, 우리 길이 그것을 부르지 않는지 진짜로도 본다
if [ -x /usr/sbin/ab ]; then
  H=$T/home-apache; mkdir -p "$H"
  env -i HOME="$H" PATH="$T/bin-node:/usr/sbin:/usr/bin:/bin" SKILL="$SKILL" sh "$T/run.sh" inline "$here/docs/board" "$H/out.html" >/dev/null 2>"$T/err"
  if [ $? = 0 ] && cmp -s "$T/ref.html" "$H/out.html" && ! grep -qi 'apachebench\|usage: ab' "$T/err"; then ok; else bad 'ApacheBench가 있는 PATH에서 node로 넘어가지 않았다'; fi
fi

echo "맞다 $pass · 틀리다 $fail"
[ "$fail" = 0 ]
