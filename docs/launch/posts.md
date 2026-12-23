# 알릴 글 초안

이 글은 1.9.0(이 저장소의 마지막 판)에 맞춘 초안이다. 판을 낸 뒤에 올린다.

올리는 사람이 고쳐서 올린다. 같은 글을 여러 곳에 그대로 뿌리지 않고, 곳마다 읽는 사람에 맞춰 따로 쓴다. `[영상 주소]`처럼 대괄호 칸은 올릴 때 채운다.

## 1. 깃허브 저장소 설명 · 토픽

아직 바꾸지 않았다. 아래는 안이고, 고르고 넣는 것은 올리는 사람이 한다.

한국어 한 줄(README.ko.md 첫 줄과 같다):

> 요구가 바뀌면 어디를 다시 볼지 켜 주는 설계 보드

설명(About, 영어 한 줄) 안 셋. 하나를 고르면 README.md · README.en.md의 첫 줄도 같은 글로 맞춘다. 지금 README에는 1번이 들어 있다.

1. > A design board that lights up what to recheck when a requirement changes.
2. > Change a requirement, and the board shows which designs, data and tests to look at again.
3. > An architecture board, drawn from your code, that traces each requirement to the design, data and tests it touches.

어느 안이든 뒤에 어떻게 얻는지를 붙인다:

> … Drawn from your code by a Claude Code skill; also tried in Copilot CLI and Antigravity CLI.

토픽 안(지금 있는 `main-project`는 그대로 두고 더한다). 전에 적어 둔 것에서 `infinite-canvas`를 빼고 `requirements-traceability` · `impact-analysis` · `github-copilot` · `antigravity`를 더했다. 뒤의 둘은 2026-12-15에 그 두 AI에서 보드가 나와 점검을 통과한 것을 보고 넣었다(README 설치 절의 표). Gemini CLI · Codex는 돌려 보지 못해 넣지 않았다.

`claude-code` `claude-code-plugin` `claude-skills` `agent-skills` `architecture` `architecture-diagram` `archimate` `requirements-traceability` `impact-analysis` `uml` `diagrams` `documentation` `developer-tools` `github-copilot` `antigravity`

웹사이트 칸: `https://gamercross.github.io/archi-board/` (지금 그대로)

넣는 명령(올릴 사람이 확인하고 돌린다):

```
gh repo edit gamercross/archi-board --description "…고른 설명…"
gh repo edit gamercross/archi-board --add-topic claude-code,claude-code-plugin,claude-skills,agent-skills,architecture,architecture-diagram,archimate,requirements-traceability,impact-analysis,uml,diagrams,documentation,developer-tools,github-copilot,antigravity
```

## 2. GeekNews(긱뉴스) — Show GN

제목:

> Show GN: archi-board – Claude Code에 한 마디 하면 코드 아키텍처 보드가 생기는 스킬

본문:

> 프로젝트 구조를 새로 들어온 사람에게 설명하려면 문서를 따로 써야 하고, 그 문서는 코드가 바뀌면 금방 틀려집니다. archi-board는 Claude Code 스킬로, "이 프로젝트 아키텍처 보드 만들어줘"라고 하면 코드와 문서를 읽어 브라우저에서 끌고 확대하는 보드 한 장을 만듭니다.
>
> - 앞면은 처음 보는 사람용입니다. 누가 쓰고, 무엇을 받고, 어떤 차례로 돌고, 무엇이 받쳐 주는지를 쉬운 말로 한 장에 그립니다.
> - 뒷면은 만드는 사람용입니다. 객체 지도, 데이터 지도, 유즈케이스 순서도, 그리고 클래스 · 시퀀스 · ER 등 표준 다이어그램 15종이 있습니다(1.9.0에서 타이밍 그림이 더해졌습니다). 상자를 누르면 안쪽 부품으로 한 단계씩 들어갑니다.
> - 상자마다 근거 파일이 붙고, 코드에서 확인되지 않는 칸은 비워 둡니다.
> - 스킬은 `board-data.js` 한 파일만 쓰고, 그리는 엔진은 공용 주소에서 불러옵니다. 엔진이 고쳐지면 이미 만든 보드도 다시 만들지 않고 바뀝니다.
>
> 설치는 Claude Code에서 두 줄입니다.
>
> ```
> /plugin marketplace add gamercross/archi-board
> /plugin install archi-board@archi-board
> ```
>
> 깔기 전에 보드를 눌러 볼 수 있습니다. 이 저장소를 archi-board로 그린 보드입니다: https://gamercross.github.io/archi-board/
>
> 아직 인터랙션 개요 다이어그램은 못 그리고, 보드를 여는 데 인터넷이 필요합니다(엔진을 받기 때문, 한 파일 사본은 예외). 써 보시고 막히는 곳을 이슈로 남겨 주시면 고치겠습니다.
>
> https://github.com/gamercross/archi-board

## 3. 유튜브 쇼츠

제목(한국어 · 영어 중 하나):

> 코드 읽고 아키텍처 보드 그려 주는 Claude Code 스킬 #shorts
>
> Claude Code skill that draws an architecture board from your code #shorts

설명:

> Claude Code에 "이 프로젝트 아키텍처 보드 만들어줘" 한 마디 → 코드를 읽어 보드 한 장을 만듭니다. 화면은 실제 보드를 찍었고, 예시는 지어낸 메모 앱입니다.
>
> 설치(Claude Code):
> /plugin marketplace add gamercross/archi-board
> /plugin install archi-board@archi-board
>
> 깔기 전에 눌러 보기: https://gamercross.github.io/archi-board/
> 코드: https://github.com/gamercross/archi-board
>
> #ClaudeCode #아키텍처 #개발자도구 #다이어그램

유튜브 가로 영상(긴 판)도 같은 설명에 장면 시각을 더한다:

> 0:00 한 마디로 시작 · 0:04 보드 한 장 · 0:09 상자 누르기 · 0:14 안쪽 부품으로 · 0:19 표준 다이어그램 · 0:24 설치 두 줄

## 4. 인스타그램(릴스)

캡션:

> 프로젝트 구조, 문서로 따로 쓰지 말고 보드로 보세요.
>
> Claude Code에 "이 프로젝트 아키텍처 보드 만들어줘" 한 마디면 코드를 읽어서
> 처음 보는 사람용 그림 한 장 + 만드는 사람용 지도가 나와요.
> 상자를 누르면 안쪽 부품으로 들어가요.
>
> 설치는 Claude Code에서 두 줄 · 깔기 전에 눌러 보기는 프로필 링크
> 🔗 github.com/gamercross/archi-board
>
> #ClaudeCode #개발자 #코딩 #아키텍처 #개발공부 #사이드프로젝트 #오픈소스

프로필 링크: `https://gamercross.github.io/archi-board/`

## 영상

30초 영상 넷(가로 1920×1080 · 세로 1080×1920, 한국어 · 영어 자막)은 저장소 밖에 둔다. 화면은 모두 실제 공개 보드를 찍었고, 보기 자료는 이 저장소의 보드와 지어낸 메모 앱 보드다. 노래는 넣지 않았다(올릴 때 플랫폼의 무료 음원을 붙인다).

## 하지 않는 것

- 별을 사거나 "별 맞교환"을 하지 않는다.
- 같은 글을 여러 커뮤니티에 한꺼번에 붙이지 않는다. 한 곳에 올리고 반응을 본 뒤 다음 곳.
- 지키지 못하는 말(모든 언어 지원 · 완벽한 그림 등)을 쓰지 않는다. 못 하는 것은 글에 적는다.
