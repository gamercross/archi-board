## 요구 번호 · 메모 앱 보드 — 요구 상자 3 · 순서도 번호 0

| 번호 | 요구 | 상태 | 채우는 상자 | 그림 | 순서도 | 객체 | 데이터 | 일 | 시험 |
|---|---|---|---|---|---|---|---|---|---|
| FR-1 | 끊겨도 쓴 글이 남는다 | 있음 | m_f1 · ac_web · bp_sync | cls_all · seq_save | save | ac_web | d_draft | wp_save | tests/draft.test.js |
| NFR-1 | 저장까지 3초 | 일부 | m_f1 · bp_save | seq_save | save | — | — | — | — |
| FR-2 | 적어 둔 메모를 다시 찾는다 | 아직 | m_f2 | seq_find | find | — | — | wp_find | — |
