# 별이 많은 저장소의 첫 화면 — 무엇이 같나

README 첫 화면(스크롤 없이 보이는 곳)만 읽고 적었다. 별 수는 이 글을 쓸 때 기준이다.

| 저장소 | 별 | 맨 위 한 줄 | 그림 | 설치 | 보기 주소 | 배지 |
|---|---|---|---|---|---|---|
| obra/superpowers (Claude Code 스킬) | 33만 | "your coding agents"를 위한 개발 방법 + 스킬 묶음 | 없음 | 목차 다음, 도구마다 한 칸 | 없음 | 없음 |
| anthropics/skills (Claude Code 플러그인) | 20만 | "Skills are folders of instructions…" | 없음 | `/plugin marketplace add …` 한 줄 | 없음 | 1개 |
| excalidraw/excalidraw (화이트보드) | 13.7만 | "hand-drawn like diagrams" | 맨 위 큰 배너(밝게 · 어둡게 두 장) | 아래쪽(npm) | 맨 위 링크 줄 첫 칸 | 6개 |
| mermaid-js/mermaid (글 → 그림) | 9만 | "Generate diagrams from Markdown-like text." | 로고 | 아래쪽 | **Live Editor!** 굵게 | 1개 |
| tldraw/tldraw (무한 캔버스) | 5만 | "Build infinite canvas apps in React" | 맨 위 그림 | 바로 아래 Quick start | Docs · Examples 링크 줄 | 4개 |
| terrastruct/d2 (글 → 다이어그램) | 2.6만 | "turns text to diagrams" | **움직이는 그림(gif)** + 놀이터 단추 | 아래쪽 | Playground 단추 | 7개 |

## 같은 것 다섯

1. **맨 위 한 줄은 "무엇을 해 주나"다.** 기술 이름보다 결과(그림이 나온다 · 캔버스를 만든다)를 말한다. 열 낱말 안쪽.
2. **그림 도구는 그림이 먼저다.** excalidraw · tldraw · d2는 한 줄 바로 아래에 결과 그림이 있다. d2는 움직이는 그림으로 여러 모양을 한 번에 보인다.
3. **"써 보기" 주소가 맨 위에 있다.** mermaid의 Live Editor, d2의 Playground, excalidraw의 편집기 링크. 깔기 전에 눌러 볼 수 있다.
4. **스킬 · 플러그인은 설치 한 줄이 이르다.** anthropics/skills는 `/plugin marketplace add`를 첫 화면에 둔다. 스킬은 그림보다 "어떻게 넣나"가 먼저 궁금하다.
5. **배지는 적다.** 많아도 첫 줄 하나에 모으고, 라이선스 · 판 · 채팅 정도다. 스킬 저장소는 거의 없다.

## archi-board에 가져온 것

- 한 줄: "Say one sentence in Claude Code, get an architecture board of your codebase." (결과 + 어떻게)
- 바로 아래 움직이는 그림(10초 안): 전체 보드 → 한 장 그림 → 상자 누르기 → 안으로 → 나오기. 보기 자료는 지어낸 메모 앱 보드다.
- 그림 바로 아래 두 가지: **설치 두 줄**과 **보기 보드 주소**(깔기 전에 눌러 보는 곳).
- 배지는 라이선스 · 검사 둘만.
- 긴 설명(무엇이 그려지나 표 · 구조 · 엔진 고칠 때)은 그 아래로 내린다.

## 처음 보는 사람 흉내

맥락 없는 새 AI에게 README 맨 위(설치 단락까지)만 주고, 도구 없이 "이게 무엇이고 어떻게 까나"를 물었다.

- 맞게 말한 것: Claude Code 플러그인이라는 것, 설치 두 줄, 그 뒤에 할 말("Make an architecture board for this project"), 결과 자리 `docs/board/index.html`, 깔기 전에 눌러 볼 주소.
- 헷갈린다고 한 것과 고친 것:
  - "check scripts"가 무엇인지 모르겠다 → 스킬이 쓴 보드를 Node 스크립트로 점검한다고 풀어 썼다.
  - 엔진을 누가 어디서 주나 → 이 저장소의 GitHub Pages에서 받는다고 적고 "업데이트가 저절로 되는 두 곳"으로 잇는다.
- 그대로 둔 것: Claude Code 판 · `docs/board/`를 커밋할지 · 다이어그램 이름(ER · 시퀀스)은 아래 본문이나 다음 판에서 다룬다.
