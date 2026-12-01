# 6단계 · PELOVA MCP — check → gate

## design_check
- design.md 없음 → 색 대비 · 팔레트 점검은 하지 못함(엔진 CSS가 색의 원천).
- 웹 글꼴: `docs/board/index.html`(엔진 CSS를 공용 주소에서 받음). 보드의 원래 설계라 그대로 둠.

## gate — 잠김 1 (거짓 경보로 판단)
- `talks/2026-11-18-sw-engineering/assets/runtime.js:405` "Cards remember position/size in localStorage"
  → 여기 "Cards"는 화면의 카드 창이고 결제 카드가 아니다. 비밀번호 · 카드 번호를 저장하지 않는다.
  이번 PR이 건드리지 않은 파일이라 고치지 않았다.
- 주의 34개는 엔진의 innerHTML 등 이전부터 있던 것.

점검은 보증이 아니다. 본 것: 비밀값 · .env · 외부 스크립트 · 위험 코드 · 브라우저 저장 · http 주소 · 가짜 패키지.
못 본 것: 로그인 · 권한 · 서버 설정 · 라이브러리 취약점.
