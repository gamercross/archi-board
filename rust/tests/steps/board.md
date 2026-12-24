# 아키보드 — 단계 순서 표

단계 7 · 모델 69 · 창 20 · step 칸 2

| 단계 | 모델 | 이름 | 꼴 | 고른 까닭 |
|---|---|---|---|---|
| 1 왜 | `reqs` | 요구 번호 | FR-1 · NFR-1 · FR-2 · NFR-2 … |  |
| 1 왜 | `frame:v_method` | 왜 읽기 쉬운가 | 앞면 그림 | 상자 16개 중 왜 8 |
| 1 왜 | `frame:v_design` | 설계 지도 | 설계 지도 | 레이아웃 view + map |
| 1 왜 | `frame:v_course_plan` | 과목 요구 | 앞면 그림 | 상자 18개 중 왜 9 |
| 1 왜 | `frame:v_course_req` | 분석서 요구 | 앞면 그림 | 상자 14개 중 왜 7 |
| 1 왜 | `frame:practices` | 모범사례 | 카드 창 | step 칸 |
| 1 왜 | `dia:req_fr1` | 코드를 읽어 구조를 한 장으로 그린다 | 요구 다이어그램 | 그림 종류 requirement |
| 1 왜 | `dia:req_nfr1` | 엔진이 좋아지면 만든 보드도 좋아진다 | 요구 다이어그램 | 그림 종류 requirement |
| 1 왜 | `dia:req_fr2` | 처음 보는 사람용과 만드는 사람용을 나눈다 | 요구 다이어그램 | 그림 종류 requirement |
| 1 왜 | `dia:req_nfr2` | 5초 안에 무엇인지 안다 | 요구 다이어그램 | 그림 종류 requirement |
| 1 왜 | `dia:req_fr3` | 요구가 바뀌면 다시 볼 곳을 알려 준다 | 요구 다이어그램 | 그림 종류 requirement |
| 1 왜 | `dia:req_fr4` | 보드에서 분석서와 계획서를 만든다 | 요구 다이어그램 | 그림 종류 requirement |
| 2 누가 무엇을 | `frame:v_arch` | 한눈에 보기 | 한 장 그림 | 처음 여는 창 (start) |
| 2 누가 무엇을 | `frame:v_usecase` | 누가 무엇을 | 앞면 그림 | 상자 12개 중 누가 무엇을 8 |
| 2 누가 무엇을 | `ucs` | 유즈케이스 | 7개 |  |
| 2 누가 무엇을 | `dia:uc_all` | archi-board로 하는 일 | 유스케이스 다이어그램 | 그림 종류 usecase |
| 3 차례 | `frame:v_bpmn` | 만드는 차례 | 차례 사슬 | 상자 16개 중 차례 7 |
| 3 차례 | `frame:v_flow` | 보드가 되는 길 | 차례 사슬 | step 칸 |
| 3 차례 | `frame:v_proc` | 순서도 | 차례 사슬 | 상자 26개 중 차례 17 |
| 3 차례 | `frame:v_models` | 표준 그림 | 카드 창 | 그림 15개 중 차례 5 |
| 3 차례 | `frame:bpmn_loop` | 한 바퀴 | 메인 흐름 고리 | 레이아웃 ring |
| 3 차례 | `uc:uc_first` | 처음 보는 사람이 보드를 열고 무엇인지 안다 | 순서도 |  |
| 3 차례 | `uc:uc_eval` | 평가자가 과목 요구와 보드 칸을 맞춰 본다 | 순서도 |  |
| 3 차례 | `uc:uc_create` | 1. 코드에서 아키텍처 보드를 새로 만든다 | 순서도 |  |
| 3 차례 | `uc:uc_explore` | 2. 외부 사용자가 보드를 처음 열고 앞뒷면을 탐색한다 | 순서도 |  |
| 3 차례 | `uc:uc_bundle` | 3. 오프라인 · 아티팩트용 단일 HTML로 묶거나 다시 꺼낸다 | 순서도 |  |
| 3 차례 | `uc:uc_plan` | 보드에서 분석서와 계획서를 뽑는다 | 순서도 |  |
| 3 차례 | `uc:uc_evolve` | 4. 엔진을 개선하면 모든 보드가 다시 만들지 않아도 좋아진다 | 순서도 |  |
| 3 차례 | `dia:seq_create` | 1. 코드에서 아키텍처 보드를 새로 만든다 | 시퀀스 다이어그램 | 그림 종류 sequence |
| 3 차례 | `dia:act_create` | 1. 코드에서 아키텍처 보드를 새로 만든다 | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:seq_follow` | 처음 보는 사람이 보드를 열고 무엇인지 안다 | 시퀀스 다이어그램 | 그림 종류 sequence |
| 3 차례 | `dia:act_follow` | act_follow | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:seq_impact` | 평가자가 과목 요구와 보드 칸을 맞춰 본다 | 시퀀스 다이어그램 | 그림 종류 sequence |
| 3 차례 | `dia:act_impact` | 평가자가 과목 요구와 보드 칸을 맞춰 본다 | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:seq_plan` | 보드에서 분석서와 계획서를 뽑는다 | 시퀀스 다이어그램 | 그림 종류 sequence |
| 3 차례 | `dia:act_plan` | act_plan | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:st_follow` | 따라가며 이해한다 — 화면의 상태 | 상태 다이어그램 | 그림 종류 state |
| 3 차례 | `dia:com_create` | 1. 코드에서 아키텍처 보드를 새로 만든다 | 커뮤니케이션 다이어그램 | 그림 종류 communication |
| 3 차례 | `dia:act_deploy` | 보드를 만든다 — 점검에서 배포까지 | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:act_5sec` | 따라가며 이해한다 — 5초 시험(정해 둔 차례) | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:act_t_impact` | 다시 볼 곳을 찾는다 — 영향 시험 | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:act_t_plan` | 분석서를 뽑는다 — 빈칸은 [아직] | 액티비티 다이어그램 | 그림 종류 activity |
| 3 차례 | `dia:tm_press` | 그림 있는 상자를 눌렀을 때 | 타이밍 다이어그램 | 그림 종류 timing |
| 4 짜임 | `frame:arch_4tier` | 층별 상세 | 층별 뷰 | 절반을 채운 층 없음 (왜 9 / 27) |
| 4 짜임 | `frame:objects` | 객체 지도 | 객체 지도 | 레이아웃 objects |
| 4 짜임 | `frame:matrix` | 층 × 흐름 표 | 앱 × 유즈케이스 표 | 레이아웃 matrix |
| 4 짜임 | `dia:cls_model` | archi-board의 클래스 — 원본 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:cls_all` | archi-board 전체 클래스 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:cls_create` | 보드를 만든다 — 보드 · 창 · 상자 · 선 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:cls_follow` | 따라가며 이해한다 — 걸음 · 창 · 상자 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:cls_impact` | 다시 볼 곳을 찾는다 — 요구 · 상자 · 선 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:cls_plan` | 분석서를 뽑는다 — 보드 · 문서 · 창 사진 | 클래스 다이어그램 | 그림 종류 class |
| 4 짜임 | `dia:pkg_repo` | 저장소의 폴더 — 무엇이 무엇에 기대나 | 패키지 다이어그램 | 그림 종류 package |
| 4 짜임 | `dia:in_skill` | 보드 그리는 절차서 | 안쪽 구조 | 그림 종류 composite |
| 4 짜임 | `dia:cmp_create` | 보드를 만든다 — 틀 · 엔진 · 내용 | 컴포넌트 다이어그램 | 그림 종류 component |
| 4 짜임 | `dia:cmp_follow` | 따라가며 이해한다 — 전환 띠 · 따라가기 · 카메라 | 컴포넌트 다이어그램 | 그림 종류 component |
| 4 짜임 | `dia:cmp_impact` | 다시 볼 곳을 찾는다 — 모으기 · 비추기 · 터미널 도구 | 컴포넌트 다이어그램 | 그림 종류 component |
| 4 짜임 | `dia:cmp_plan` | 분석서를 뽑는다 — 점검 · 사진 찍기 · 문서 쓰기 | 컴포넌트 다이어그램 | 그림 종류 component |
| 4 짜임 | `dia:obj_follow` | 따라가며 이해한다 — 마지막에 본 쪽 | 객체 다이어그램 | 그림 종류 object |
| 4 짜임 | `dia:obj_impact` | 다시 볼 곳을 찾는다 — 선 한 줄 | 객체 다이어그램 | 그림 종류 object |
| 5 데이터 | `frame:v_dataflow` | 데이터 흐름 | 앞면 그림 | 상자 13개 중 데이터 7 |
| 5 데이터 | `frame:data` | 데이터 지도 | 데이터 지도 | 레이아웃 datamap |
| 5 데이터 | `dia:er_create` | 보드를 만든다 — 선 테이블 | ER 다이어그램 | 그림 종류 er |
| 5 데이터 | `dia:dfd_plan` | 분석서를 뽑는다 — 보드 칸에서 문서 항목으로 | 자료 흐름도 | 그림 종류 dfd |
| 6 놓이는 곳 | `frame:v_place` | 무엇이 어디에 | 앞면 그림 | 상자 20개 중 놓이는 곳 12 |
| 6 놓이는 곳 | `dia:dep_place` | 무엇이 어디에 놓이나 | 배치 다이어그램 | 그림 종류 deployment |
| 7 판단 | `frame:v_insight` | 숫자로 본 보드 | 판단 차트 | 레이아웃 insight |
| 7 판단 | `frame:roadmap` | 만든 단계 | 간트 | 레이아웃 time |
| 7 판단 | `impact` | 바뀌면 다시 볼 곳 | 시작점 23개 |  |
