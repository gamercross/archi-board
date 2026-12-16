# 동아리 책장

동아리 방 책장의 책을 빌려주고 돌려받는 작은 웹 프로그램이다. (시험용으로 지어낸 프로젝트다.)

## 켜기

```
node src/server.js
```

브라우저에서 `http://localhost:3000/ledger`를 연다. 포트는 환경 변수 `PORT`로 바꾼다.

## 시험

```
node --test test/
```

## 폴더

```
docs/PRD.md        요구 다섯 줄 (R1 ~ R5)
docs/design.md     설계 메모
src/server.js      주소를 받아 일을 나눠 준다
src/loans.js       찾기 · 빌리기 · 돌려주기 규칙
src/store.js       자료 파일 읽고 쓰기
src/notify.js      알림 글 만들기
data/shelf.json    자료 (책 · 회원 · 빌린 기록 · 알림 글)
test/              시험
```
