// archi-board 자체를 설명하는 아키텍처 · BPMN · 방법론 · UI/UX 확장 보드
// 4계층(유저층 · 사용자 인터페이스 · 기능 · 인프라) × BPMN 프로세스 × 모범사례 · 방법론
window.BOARD = {
  format: 1,
  title: '아키보드',
  sub: '코드를 읽어 한 장으로 그리는 도구를, 그 도구로 그린 보드',
  start: 'v_arch',

  // 그림 — 밝은 화면용 · 어두운 화면용. 원본은 models/src/*.svg (색만 바꿔 두 벌로 뽑는다)
  images: {
    'requirement': {light: 'models/requirement.webp', dark: 'models/requirement.dark.webp'},
    'usecase': {light: 'models/usecase.webp', dark: 'models/usecase.dark.webp'},
    'class': {light: 'models/class.webp', dark: 'models/class.dark.webp'},
    'sequence': {light: 'models/sequence.webp', dark: 'models/sequence.dark.webp'},
    'state': {light: 'models/state.webp', dark: 'models/state.dark.webp'},
    'layers': {light: 'models/layers.webp', dark: 'models/layers.dark.webp'},
    'er': {light: 'models/er.webp', dark: 'models/er.dark.webp'},
    'screen': {light: 'models/screen.webp', dark: 'models/screen.dark.webp'},
    'req-fr1': {light: 'models/req-fr1.webp', dark: 'models/req-fr1.dark.webp'},
    'usecase-create': {light: 'models/usecase-create.webp', dark: 'models/usecase-create.dark.webp'}
  },

  frames: [
    // ───────── [앞면: 처음 보는 사람용 (layout: 'view')] ─────────
    {
      id: 'v_arch',
      kicker: '처음 보는 사람에게 · 한 장 그림',
      title: '아키보드 한눈에 보기',
      weight: 5,
      w: 1840,
      layout: 'view',
      cols: 4,
      rows: {
        0: '지키는 것',
        1: '누가 쓰나',
        2: '무엇을 보나',
        3: '어떤 차례로 만드나',
        5: '무엇이 받쳐 주나'
      },
      sub: '누가 쓰고 · 무엇을 보고 · 어떤 차례로 만들고 · 무엇이 받쳐 주나',
      desc: '위에서 아래로 읽는다. 지키는 것, 쓰는 사람, 보는 화면, 만드는 차례, 받쳐 주는 도구 순서다. 상자를 누르면 이어진 것만 밝게 남는다.',
      why: '처음 보는 사람이 5초 안에 무엇인지 알게 하려고 맨 앞에 둔다.'
    },
    {
      id: 'v_bpmn',
      kicker: '처음 보는 사람에게 · 만드는 차례',
      title: '말 한마디에서 보드가 열리기까지',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 5,
      rows: {
        1: '함께하는 사람',
        3: '다섯 걸음',
        4: '화면이 돕는 것',
        5: '받쳐 주는 것'
      },
      sub: '한마디에서 시작해 다섯 걸음으로 보드가 된다',
      desc: '왼쪽 화살 모양에서 시작해 오른쪽으로 다섯 걸음을 따라간다. 아래 두 줄은 그 걸음을 돕는 화면과 도구다.',
      why: '사람과 AI가 어떤 순서로 보드를 만드는지 한 줄로 보여 준다.'
    },
    {
      id: 'v_method',
      kicker: '처음 보는 사람에게 · 까닭',
      title: '왜 이 보드는 누구나 읽기 쉬운가',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 4,
      rows: {
        0: '풀려는 문제',
        0.5: '그리는 방법',
        2: '보는 방법',
        3: '내보내기 전'
      },
      sub: '어떤 문제를 · 어떻게 그려서 · 무엇을 확인하고 내보내나',
      desc: '맨 위가 풀려는 문제다. 그 아래로 그리는 방법, 보는 방법, 내보내기 전에 확인하는 것을 차례로 읽는다.',
      why: '왜 이렇게 그리는지 까닭을 한 장에 모아 두려고 둔다.'
    },

    // 판단 차트를 보드 위에 직접 그린다 (layout: 'insight') — 기준 · 칸마다 근거 · 근거 위치 · 값을 만든 순서까지 한 번에
    {
      id: 'v_insight',
      kicker: '처음 보는 사람에게 · 센 값',
      title: '숫자로 본 보드',
      weight: 4,
      w: 1840,
      layout: 'insight',
      aud: 'view',
      cols: 2,
      insights: ['ins_ux_gap', 'ins_flow', 'ins_status'],
      sub: '많이 이어진 부품 · 누가 누구에게 일을 넘기나 · 어디까지 만들었나',
      desc: '세 그림의 숫자는 보드를 열 때마다 상자 · 선 · 순서도에서 센다. 걱정되는 정도처럼 셀 수 없는 값은 사람이나 AI가 기준과 근거를 함께 적는다.',
      why: '숫자만 보여 주면 믿어도 되는지 알 수 없다. 기준과 근거를 같은 자리에 두어 누구나 다시 확인할 수 있게 한다.'
    },

    // ───────── [앞면 · 12/1 더함: 동적 그림 셋 · 정적 그림 하나 · 데이터 흐름 · 과목 요구 대응표] ─────────
    // 동적 = 차례대로 움직이는 것(흐름 · 절차 · 유즈케이스), 정적 = 어디에 무엇이 있나(구성과 위치 · 객체 지도 · 데이터 지도)
    {
      id: 'v_flow',
      kicker: '동적 그림 1 · 흐름',
      title: '말 한마디가 보드가 되는 길',
      button: '동적',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 4,
      rows: {0: '점검', 1: '차례', 2: '보는 곳'},
      sub: '사람 → 스킬 → 내용 파일 → 엔진 → 화면, 번호 차례대로',
      desc: '상자 아래 번호를 1부터 따라 읽는다. 실선 화살표는 다음 차례, 점선은 파일을 쓰고 읽는 일이다. 6에서 보드를 본 사람이 다시 1로 돌아가 고칠 곳을 말한다.',
      why: '처음 보는 사람이 "누가 무엇을 하면 그림이 나오나"를 한 줄로 알게 하려고 둔다.'
    },
    {
      id: 'v_proc',
      kicker: '동적 그림 2 · 절차',
      title: '만들기 · 고치기 · 꺼내기 순서도',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 6,
      rows: {1: '시작', 2: '판단 1', 3: '차례 1', 4: '차례 2', 5: '판단 2', 6: '끝'},
      sub: '세 줄기를 위에서 아래로. 판단은 "?"로 끝나고, 오른쪽 칸이 "예"일 때 가는 곳',
      desc: '왼쪽부터 만들기 · 고치기 · 꺼내기(묶은 한 파일에서 내용 파일을 다시 꺼냄). 판단 상자의 오른쪽 칸이 "예"일 때 가는 곳이고, "아니오"면 아래로 내려간다. 보라 "?" 상자가 판단, 주황 "금지" 상자가 하면 안 되는 일이다. 엔진에는 마름모 모양이 없어 판단은 동기 층의 평가 모양으로 그렸다.',
      why: '새 팀원이 보드를 처음 만들 때와 고칠 때 어디서 멈추고 무엇을 하지 않는지 알게 하려고 둔다.'
    },
    {
      id: 'v_design',
      kicker: '설계 지도 · 요구에서 화면까지',
      title: '요구 하나가 설계가 되는 길',
      button: '설계 지도',
      weight: 5,
      w: 1120,
      layout: 'view',
      cols: 2,
      rows: {1: '요구', 2: '기능', 3: '정적', 4: '동적'},
      sub: '칸을 누르면 글 · 그림 · 표 · 원본이 나온다',
      desc: '위에서 아래로 읽는다. 요구에서 기능이 나오고, 그 기능을 어떻게 설계했는지로 내려간다.',
      why: '요구에서 시작해 설계가 채워지는 차례를 한 장에서 이어 보려고 둔다.'
    },
    {
      id: 'v_models',
      kicker: '처음 보는 사람에게 · 표준 표기',
      title: '표준 표기로 본 모델',
      weight: 4,
      w: 2400,
      layout: 'cards',
      aud: 'view',
      cols: 4,
      imgRatio: 0.405,
      ch: 424,
      sub: '요구에서 화면까지, 설계 단계마다 그림 한 장',
      desc: '왼쪽 위부터 설계한 차례다. 그림을 누르면 크게 뜨고, 카드 아래 단추로 다음 그림이나 보드의 그 칸으로 간다.',
      why: '엔진이 아직 그리지 못하는 표기(유스케이스 타원 · 다중도 · 상태)를 그림으로 보태려고 둔다.'
    },
    {
      id: 'v_usecase',
      kicker: '동적 그림 3 · 유즈케이스',
      title: '누가 와서 무엇을 하나',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 4,
      rows: {1: '누가', 2: '하고 싶은 일', 5: '여는 칸'},
      sub: '처음 보는 사람 · 평가자 · 새 팀원 · 만드는 사람, 넷이 각자 여는 칸',
      desc: '위 띠의 사람마다 아래로 읽는다. 맨 아래가 그 사람이 보드에서 여는 칸이다. 창 아래 순서도 둘(처음 열기 · 요구 맞춰 보기)은 차례를 칸마다 보여 준다.',
      why: '유즈케이스 다이어그램(누가 무엇을)과 유즈케이스 순서도(어떤 차례로)를 한 창에 두려고 둔다.'
    },
    {
      id: 'v_place',
      kicker: '정적 그림 · 구성과 위치',
      title: '무엇이 어디에 있나',
      button: '정적',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 4,
      rows: {1: '누가', 3: '내 컴퓨터', 4: '관리자', 5: '공개 저장소', 7: '공개 주소', 8: '읽는 법'},
      sub: '묶음 상자 하나가 한 자리. 색과 점선으로 누가 손대는 것인지 나눈다',
      desc: '띠마다 한 자리다. 파랑은 쓰는 사람이 보거나 쓰는 것, 초록은 관리자만 고치는 것, 점선은 아직 짓지 않은 것이다. 맨 아래 "읽는 법" 묶음이 범례다.',
      why: '보드 파일 · 엔진 · 스킬이 서로 다른 곳에 살아서, 고칠 때 어디로 가야 하는지 헷갈리지 않게 하려고 둔다.'
    },
    {
      id: 'v_dataflow',
      kicker: '데이터 흐름 · 데이터가 움직이는 길',
      title: '내용 파일 하나가 어디로 가나',
      button: '데이터 흐름',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 5,
      rows: {1: '들어오는 것', 4: '일하는 것', 6: '남는 것', 7: '보는 곳'},
      sub: '코드는 읽기만 하고, 쓰는 파일은 내용 파일 하나. 거기서 화면 · 한 파일 · 다른 도구로 간다',
      desc: '점선 화살표가 데이터를 쓰고 읽는 길이다. 프로젝트 코드는 읽기만 하고 고치지 않는다. 보기 기억은 그 브라우저에만 남고, 메모는 아티팩트로 올렸을 때만 남는다.',
      why: '"내 코드가 어디로 나가나"와 "무엇이 남나"를 처음 보는 사람이 바로 알게 하려고 둔다.'
    },
    {
      id: 'v_course_plan',
      kicker: '과목 요구 1 · 프로젝트 관리 계획서',
      title: '계획서 항목에 답하는 칸',
      button: '과목 요구',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 3,
      rows: {1: '개요 · 목표', 2: '개발 절차', 3: '일정 · WBS', 4: '팀 · 역할', 5: '변경 · 산출물', 6: '개발 환경', 7: '산출물 담당', 8: '리스크', 9: '팀 미팅'},
      sub: '왼쪽은 SW공학 과목 텀 프로젝트의 계획서 항목, 오른쪽은 그 항목에 답하는 보드 칸',
      desc: '줄마다 왼쪽 요구 상자를 오른쪽 칸이 채운다(점선 화살표 = 이룬다). "일부"는 칸은 있지만 계획서 항목을 다 채우지 못한 것, "아직"은 답하는 칸이 없는 것이다. 칸을 누르면 그 그림으로 간다.',
      why: '평가자가 과목에서 낸 계획서 항목과 보드를 하나씩 맞춰 볼 수 있게 하려고 둔다.'
    },
    {
      id: 'v_course_req',
      kicker: '과목 요구 2 · 요구사항 분석서',
      title: '분석서 항목에 답하는 칸',
      weight: 4,
      w: 1840,
      layout: 'view',
      cols: 3,
      rows: {1: '문맥도 · 행위자', 2: '유즈케이스 설명', 3: '정적 분석 · CRC', 4: '동적 분석', 5: '인터페이스', 6: '제약사항', 7: '추적표'},
      sub: '분석서의 목차 순서대로 한 줄씩. 강의 3 ~ 9장(요구 · 기능 · 정적 · 동적 · 아키텍처 · 데이터 · UI)과 같은 차례',
      desc: '줄마다 왼쪽 분석서 항목을 오른쪽 보드 칸이 채운다. 이 창 자체가 요구사항 추적표다 — 요구 상자를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 칸이 밝게 남는다.',
      why: '요구사항 분석서의 그림(행위자 표 · 유즈케이스 · CRC · 순서도)이 보드 어디에 있는지 한 번에 찾게 하려고 둔다.'
    },

    // ───────── [뒷면: 만드는 사람용 (layout: 'rows' | 'ring' | 'cards' | 'time' | 'objects' | 'datamap' | 'matrix')] ─────────
    {
      id: 'bpmn_loop',
      kicker: '메인 흐름 · BPMN 순환 고리',
      title: '코드 · 아키텍처 보드 동기화 한 바퀴',
      weight: 5,
      w: 1120,
      layout: 'ring',
      main: true,
      ring: ['bp_front', 'bp_read', 'bp_write', 'bp_check', 'bp_serve', 'bp_sync'],
      center: ['ba_agent'],
      sub: '앞면 설계 → 코드 역공학 → 데이터 합성 → 정적 점검 → 렌더링 · 시험 → 증분 갱신',
      desc: '코드와 문서가 따로 놀지 않도록 에이전트가 6단계 BPMN 고리를 돌며 보드를 만들고 유지보수한다.',
      why: '이 스킬의 핵심 작동 원리(생성 → 검증 → 탐색 → 증분 갱신)가 도는 중심 고리이므로 메인 창으로 둔다.',
      recent: [
        ['11/03', '엔진 1.3 발표 모드 · 플로팅 투어 배너 · 코치마크 및 쇼케이스 헤더 구현 완료'],
        ['11/01', '엔진 1.2 앞면(처음 보는 사람) / 뒷면(만드는 사람) 전환 도입']
      ]
    },
    {
      id: 'arch_4tier',
      kicker: 'ArchiMate 상세 창 · 4계층 + BPMN 순서도',
      title: '유저층 · UI · 기능 · 인프라 상세 구조',
      weight: 5,
      w: 1520,
      layout: 'rows',
      button: '4계층 ArchiMate',
      sub: '동기 · 전략 · 업무(유저/BPMN) · 프로그램(UI/기능) · 기술(인프라) · 이행 전 계층과 스윔레인 순서도',
      desc: '4계층의 모든 구성요소를 ArchiMate 3 표준 층별로 매핑하고, 아래쪽에 4가지 핵심 BPMN 유즈케이스 스윔레인 순서도를 배치했다.',
      why: '엔지니어와 에이전트가 실제 파일 위치(c)와 컴포넌트 간 관계, 실행 시퀀스를 한 창에서 대조할 때 본다.'
    },
    {
      id: 'practices',
      kicker: '모범사례 · 방법론 카탈로그',
      title: '8대 아키텍처 방법론 & UI/UX 모범사례',
      weight: 4,
      w: 2400,
      layout: 'cards',
      cols: 4,
      ch: 560,
      button: '모범사례 · 방법론',
      sub: '이중 청중 분리 · 5초 인지 시험 · BPMN 사슬 · 코드 사실주의 · 정량 루브릭 · 무중단 엔진 · 쇼케이스 UX',
      desc: '스킬에 내장된 6가지 핵심 엔지니어링/아키텍처 방법론과, 외부 사용자 확산을 위해 구현된 2가지 UI/UX 모범사례를 카드로 정리했다.',
      why: '우리 스킬이 어떤 철학과 모범사례(Best Practices)로 설계되었는지 체계적으로 설명하기 위해 두었다.',
      more: [
        {
          h: '핵심 설계 철학 3원칙',
          list: [
            '**처음 보는 사람부터 배려한다**: 부품 나열보다 4가지 질문(무엇·누구·차례·기반)에 답하는 앞면 그림을 먼저 그린다.',
            '**코드에 있는 사실만 그린다**: 추측을 금지하고, 실제 코드에 구현된 것과 미구현 상태를 명확히 구분한다.',
            '**엔진과 데이터를 분리한다**: 프로젝트에는 데이터만 두고 렌더링 엔진은 공용 주소에서 불러와 무중단으로 진화한다.'
          ],
          ol: true
        }
      ]
    },
    {
      id: 'roadmap',
      kicker: '이행 계획 · 진화 로드맵',
      title: '코어 엔진 완성에서 외부 사용자 UX 확장까지',
      weight: 3,
      w: 1240,
      layout: 'time',
      sub: '1단계 코어(v1.0~1.2) → 2단계 쇼케이스 · 온보딩 UX(완료) → 3단계 뷰어 · 발표 UX 고도화(v1.3 완료)',
      desc: '에이전트·엔지니어 중심 코어(v1.0~v1.2) 위에 일반 사용자와 외부 팀을 위한 쇼케이스 및 뷰어 UX(v1.3)까지 모두 구현한 단계별 이행 기록이다.',
      why: '코어 엔진부터 외부 온보딩·발표 모드까지 어떤 순서로 완성되었는지 한눈에 보여 주기 위해 둔다.'
    },
    {
      id: 'objects',
      kicker: '정적 그림 · 부품 카드',
      title: '객체 지도',
      weight: 5,
      w: 2200,
      layout: 'objects',
      sub: '사람 셋과 부품 여덟. 카드를 누르면 그 안으로 들어간다',
      desc: '위에서부터 쓰는 사람, 보는 화면, 만드는 도구, 받쳐 주는 것이다. 카드를 누르면 안쪽 부품과 하는 일이 나오고, 부품을 누르면 한 단계 더 들어간다.',
      why: '코드를 고치기 전에 어느 부품이 무엇을 맡는지 보려고 연다.'
    },
    {
      id: 'data',
      kicker: '정적 그림 · 데이터가 놓이는 곳',
      title: '데이터 지도',
      weight: 5,
      w: 2200,
      layout: 'datamap',
      sub: '데이터 여섯이 어디에 놓이고, 누가 쓰고 읽는지',
      desc: '데이터가 놓이는 곳이 넷 있고, 그 안의 카드가 데이터 하나다. 카드를 누르면 무엇이 들었는지, 누가 쓰고 읽는지 나온다.',
      why: '내용 파일 하나가 어디로 가고 무엇이 남는지 보려고 둔다.'
    },
    {
      id: 'matrix',
      kicker: '교차 분석 · 계층 × 유즈케이스',
      title: '4계층 부품 × BPMN 유즈케이스 행렬',
      weight: 3,
      w: 1120,
      layout: 'matrix',
      button: '계층 × 흐름 표',
      sub: '어느 계층의 주체와 부품이 어느 BPMN 시나리오에 몇 번 참여하는가',
      desc: '유저층 · UI · 기능 · 인프라의 각 구성요소가 4가지 핵심 BPMN 유즈케이스에서 보내고 받는 횟수를 한 표로 요약한다.',
      why: '부품 간 결합도와 유즈케이스별 책임 분담을 한눈에 점검하기 위해 둔다.'
    }
  ],

  // ───────── [모범사례 · 방법론 카드 (layout: 'cards')] ─────────
  cards: [
    // 표준 표기로 본 모델: v_models (els는 보드에서 같은 내용이 있는 상자) — 그림은 docs/board/models/, 상태 다이어그램은 engine/v1/board.js를 눌러 보고 그렸다
    {f: 'v_models', id: 'md_requirement', no: '1', k: '요구분석', n: '요구 둘과 확인 방법', img: 'requirement', lead: '기능적 요구와 비기능적 요구로 나누고, 확인하는 방법을 한 줄씩 붙였다.', els: ['vu_w1', 'va_goal'], to: ['md_usecase']},
    {f: 'v_models', id: 'md_usecase', no: '2', k: '기능적 모델', n: '유스케이스 다이어그램', img: 'usecase', lead: '사람 넷과 하고 싶은 일. 만들고 고칠 때는 점검을 반드시 포함한다.', els: ['vu_first', 'vu_eval', 'vu_new', 'vu_maker'], to: ['md_class']},
    {f: 'v_models', id: 'md_class', no: '3', k: '정적 모델', n: '정적 다이어그램(클래스)', img: 'class', lead: '보드 · 창 · 상자 · 선. 선 하나는 상자 둘을 잇는다.', els: ['df_data'], to: ['md_sequence']},
    {f: 'v_models', id: 'md_sequence', no: '4', k: '동적 모델', n: '시퀀스 다이어그램', img: 'sequence', lead: '말 한마디 뒤에 오가는 차례. 잘못이 남은 동안 점검을 되풀이한다.', els: ['fl_skill', 'fl_check'], to: ['md_state']},
    {f: 'v_models', id: 'md_state', no: '5', k: '동적 모델', n: '상태 다이어그램', img: 'state', lead: '보드 화면의 상태. 상자를 누르면 이어진 것만 밝고, 빈 곳을 누르면 보던 쪽으로 돌아온다.', els: ['va_ui_sw', 'va_ui_pn'], to: ['md_layers']},
    {f: 'v_models', id: 'md_layers', no: '6', k: '아키텍처', n: '층으로 나눈 그림', img: 'layers', lead: '화면 틀이 공용 엔진을 부르고, 엔진이 보드 내용을 읽는다.', els: ['ps_proj', 'ps_engineurl'], to: ['md_er']},
    {f: 'v_models', id: 'md_er', no: '7', k: '데이터 설계', n: 'ER 다이어그램', img: 'er', lead: '상자와 상자의 다대다를 선 한 줄로 푼다.', els: ['cr_a3', 'cr_r3'], to: ['md_screen']},
    {f: 'v_models', id: 'md_screen', no: '8', k: 'UI 설계', n: '화면 그림', img: 'screen', lead: '눌린 단추로 지금 쪽이 보이고, 누른 결과가 바로 밝게 남는다.', els: ['va_ui_sw', 'fl_skill'], to: ['md_requirement']},
    {
      f: 'practices',
      id: 'c_dual',
      no: '1',
      k: '방법론 1 · 청중 분리',
      n: '이중 청중 아키텍처 (앞면 · 뒷면)',
      tag: 'ArchiMate Viewpoint',
      s: 'done',
      lead: '처음 보는 사람(앞면)과 만드는 사람(뒷면)의 뷰포인트를 분리한다.',
      sections: [
        {h: '해결하는 문제', p: '개발자용 부품 지도부터 보여 주면 기획자·평가자·새 팀원은 첫 화면에서 길을 잃는다.'},
        {h: '핵심 규칙', list: ['앞면은 쉬운 말과 큰 흐름(한 장 그림 · 차례 그림)만 배치', '상자마다 see 링크로 뒷면 상세 객체·코드와 양방향 연결']},
        {h: '구현 위치', code: [['청중 전환', 'engine/v1/board.js'], ['앞면 설계법', 'skills/archi-board/references/audience.md']]}
      ],
      els: ['ac_shell', 'ac_skill'],
      to: ['c_5sec']
    },
    {
      f: 'practices',
      id: 'c_5sec',
      no: '2',
      k: '모범사례 2 · 인지 부하 제어',
      n: '5초 인지 시험 & 쉬운 말 규칙',
      tag: 'UX Cognitive Load',
      s: 'done',
      lead: '5초 동안 보고 가린 뒤 "무엇이고 어떤 차례인지" 답할 수 있어야 통과다.',
      sections: [
        {h: '정량 제한 규칙', list: ['한 장에 상자 25개 이내 (30개 초과 시 점검 경고)', '차례 틀 안의 단계는 3~6개 이내', '상자 이름은 22자 이내, 코드/경로/이슈번호 표기 금지']},
        {h: '검증 방식', say: '이게 무엇이고 누구를 돕나요? 어떤 차례로 쓰나요?'},
        {h: '자동 점검', code: [['쉬운 말 정규식 검사', 'skills/archi-board/scripts/check.mjs']]}
      ],
      els: ['ac_check'],
      to: ['c_bpmn']
    },
    {
      f: 'practices',
      id: 'c_bpmn',
      no: '3',
      k: '방법론 3 · 프로세스 & 유저 스토리',
      n: 'BPMN × ArchiMate × 유저 스토리 융합',
      tag: 'BPMN + User Story',
      s: 'done',
      lead: '정적 계층(ArchiMate), 시간 순서(BPMN 사슬·순서도), 사용자 장면 이야기(story)를 결합한다.',
      sections: [
        {h: '앞면 BPMN 사슬', p: '시작 사건(bevent 갈매기) → 프로세스 틀(kids 가로 사슬) → 단계별 자동 이어짐(triggering) 화살표로 직관적 흐름을 그린다.'},
        {h: '뒷면 순서도 & 유저 스토리', list: ['lanes와 usecases로 주체 간 요청·응답(r)·예외 갈래(alt) 표현', '순서도 카드를 누르면 누가·무엇을·왜와 장면별 보는 것(sees + basis)이 열리고 순서도가 함께 움직인다']},
        {h: '구현 위치', code: [['가로 사슬 & 유저 스토리(openUStory)', 'engine/v1/board.js']]}
      ],
      els: ['ac_canvas', 'ac_panel'],
      to: ['c_fact']
    },
    {
      f: 'practices',
      id: 'c_fact',
      no: '4',
      k: '방법론 4 · 역공학 원칙',
      n: '코드 사실주의 역공학 (Fact-Only)',
      tag: 'Reverse Engineering',
      s: 'done',
      lead: '코드에서 확인된 사실만 적고, 추측은 비우며 제안은 [제안]으로 표시한다.',
      sections: [
        {h: '읽는 순서 (작은 것부터)', list: ['1. 진입점 기반 부품 목록 (객체 지도 뼈대)', '2. 함수 호출을 따라가는 오가는 길 (순서도)', '3. 저장소 grep 기반 데이터 지도', '4. 동기와 이행 계획']},
        {h: '보안 철칙', p: '키 · 토큰 · 비밀번호 · 서버 주소 · 실명은 절대 적지 않는다(환경변수 이름만 허용).'},
        {h: '구현 위치', code: [['역공학 절차서', 'skills/archi-board/references/reading-code.md']]}
      ],
      els: ['ac_skill'],
      to: ['c_rubric']
    },
    {
      f: 'practices',
      id: 'c_rubric',
      no: '5',
      k: '방법론 5 · 설명 가능한 평가',
      n: 'Rubric · Basis 기반 정량 판단 차트',
      tag: 'Explainable AI Insight',
      s: 'done',
      lead: '위험도·복잡도·성숙도는 먼저 채점 기준(rubric)을 세우고 코드 근거(basis)를 남긴다.',
      sections: [
        {h: '3가지 시각화 차트', list: ['열지도(heatmap): 부품 × 평가 기준 매트릭스', '막대(bar): 상태 분포 · 완료율 집계', '흐름도(sankey): 계층 · 부품 간 단방향 호출량']},
        {h: '일관성 보장', p: '근거(basis)나 기준(rubric)이 빠지면 check.mjs가 즉시 경고하고 화면에도 근거 없음을 표시한다.'},
        {h: '구현 위치', code: [['차트 렌더러 & 점검', 'engine/v1/board.js']]}
      ],
      els: ['ac_panel', 'ac_check'],
      to: ['c_cdn']
    },
    {
      f: 'practices',
      id: 'c_cdn',
      no: '6',
      k: '모범사례 6 · 인프라 아키텍처',
      n: '엔진 · 데이터 분리와 무중단 자동 갱신',
      tag: 'Zero-Maintenance CDN',
      s: 'done',
      lead: '프로젝트는 board-data.js 하나만 관리하고, 엔진은 공용 CDN에서 불러온다.',
      sections: [
        {h: '작동 원리', list: ['v1 스키마 하위 호환성 유지 (칸 추가만 허용)', '엔진 개선 시 기존에 만든 모든 보드가 재생성 없이 자동 업그레이드', '오프라인·아티팩트 공유 시에만 inline.mjs로 단일 HTML 번들링']},
        {h: '무결성 파이프라인', code: [['왕복(pack/unpack) CI 검증', '.github/workflows/check.yml']]}
      ],
      els: ['ac_engine', 'ac_bundle', 'node_cdn'],
      to: ['c_ux_onboard']
    },
    {
      f: 'practices',
      id: 'c_ux_onboard',
      no: '7',
      k: 'UI/UX 모범사례 7 · 외부 확산',
      n: '쇼케이스 웰컴 헤더 & 원클릭 온보딩',
      tag: 'Onboarding UX',
      s: 'done',
      lead: '처음 방문한 사람이 10초 안에 스킬의 가치를 체험하고 설치 명령어를 복사하게 한다.',
      sections: [
        {h: '해결한 문제', p: '데모 진입 시 곧바로 메모 앱 캔버스가 열려, 비개발자나 첫 방문자가 이 도구의 정체와 설치법을 한눈에 알기 어렵던 문제를 해결했다.'},
        {h: '구현된 기능', list: ['상단 쇼케이스 배너(.sc-bar): 3단계 요약 + 원클릭 설치 명령어 복사(#scCopy)', '스킬 자체 아키텍처 보드(?board=self) ↔ 작은 메모 앱 예시(?board=memo) 즉시 전환 탭']},
        {h: '구현 위치', code: [['쇼케이스 헤더 & 탭 스위처', 'index.html']]}
      ],
      els: ['ac_shell', 'ui_showcase'],
      to: ['c_ux_viewer']
    },
    {
      f: 'practices',
      id: 'c_ux_viewer',
      no: '8',
      k: 'UI/UX 모범사례 8 · 뷰어 경험',
      n: '플로팅 투어 배너 · 발표 모드 · 코치마크',
      tag: 'Viewer & Presentation UX',
      s: 'done',
      lead: '비개발자도 발표 자료나 인터랙티브 가이드처럼 보드를 편하게 탐색하게 돕는다.',
      sections: [
        {h: '구현된 뷰어 UX (v1.3)', list: ['첫 진입 하단 플로팅 배너(#tourCta): "▶ 30초 흐름 따라가기" 즉시 실행 및 자동 숨김', '발표 모드(#bPres, #presBar): 상단 칩·미니맵을 숨기고 화살표 키로 창 간 슬라이드 이동', '3.5초 조작 코치마크(#hint): 드래그·휠·상자 클릭 안내 후 은은하게 투명도 전환']},
        {h: '구현 위치', code: [['플로팅 배너 & 발표 모드', 'engine/v1/board.js'], ['스타일 정의', 'engine/v1/board.css']]}
      ],
      els: ['ac_canvas', 'ac_panel', 'ui_pres']
    }
  ],

  // ───────── [ArchiMate 상자 (elements)] ─────────
  elements: [
    // 설계 지도: v_design — rep는 옆 칸의 보고서(엔진 1.7). 표는 요구 칸 · 순서도 · 선에서 저절로 나오고, 여기에는 설명글 · 그림 · 원본만 쓴다
    {f: 'v_design', id: 'fr1', t: 'requirement', n: '코드를 읽어 구조를 한 장으로 그린다', sub: 'FR-1 · 기능적 요구', s: 'done', row: 1, col: 0, span: 2,
     no: 'FR-1', kind: 'func', accept: '프로젝트 코드로 만든 보드가 점검에서 잘못 0개이고, 브라우저에서 한 장으로 열린다.', verify: 'demonstration',
     rep: {k: '요구분석 · 기능적 요구', img: 'req-fr1', cap: '요구 다이어그램: FR-1과 여기서 나온 유스케이스',
      p: ['구조를 설명하는 문서를 따로 써야 하는 것이 불편했습니다. 그래서 코드를 읽어 구조를 보드 한 장으로 그리는 것을 첫 요구로 정했습니다.', '"무엇을 하느냐"를 적은 것이라 기능적 요구입니다.'],
      rows: [['불편했던 것', '구조를 설명하는 문서를 따로 써야 했다']],
      src: {t: '구조를 설명하는 문서를 따로 쓰지 않아도, "이 프로젝트 아키텍처 보드 만들어줘" 한마디로 브라우저에서 끌고 확대하며 볼 수 있는 지도가 생긴다.', at: 'README 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md'}}},
    {f: 'v_design', id: 'fn1', t: 'bservice', n: '보드를 만든다', sub: '유스케이스 · 만드는 사람', s: 'done', row: 2, col: 0, span: 2,
     rep: {k: '기능적 모델 · 유스케이스', of: 'uc_create', img: 'usecase-create', cap: '유스케이스 다이어그램: 만드는 사람이 보드를 만든다',
      p: '만드는 사람이 한마디 하면 보드가 생기는 기능입니다. 만들 때는 점검이 반드시 들어가고, 잘못이 남아 있으면 고쳐서 다시 점검합니다.',
      src: {t: '점검한다. node <이 스킬 폴더>/scripts/check.mjs <자리>/board-data.js — 잘못이 0개가 될 때까지 고친다. 경고는 사용자에게 알린다', at: '스킬 절차서 · 새로 만들 때 6번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'v_design', id: 'st1', t: 'bobject', n: '보드 · 창 · 상자 · 선', sub: '정적 다이어그램 · 클래스 넷', s: 'done', row: 3, col: 1,
     rep: {k: '정적 다이어그램(클래스)', table: 'class', img: 'class', cap: '정적 다이어그램(클래스): 보드가 창을, 창이 상자를 담고 선이 상자 둘을 잇는다',
      p: '보드 한 장이 무엇으로 짜였는지 클래스 넷으로 나눴습니다. 어느 프로젝트를 그려도 이 넷은 바뀌지 않고 안에 든 내용만 바뀝니다.',
      rows: [
       ['보드', ['제목', '한 줄 설명', '처음 열 창'], ['보는 쪽 바꾸기()', '전체 보기()'], ['창을 담는다 (1 대 1..*)']],
       ['창', ['제목', '보는 사람', '답하는 질문'], ['열기()'], ['상자를 담는다 (1 대 0..*)']],
       ['상자', ['이름', '종류', '상태'], ['이어진 것 비추기()', '바뀌면 볼 곳()'], ['선이 잇는다 (2 대 0..*)']],
       ['선', ['보내는 상자', '받는 상자', '관계'], ['상자 잇기()'], ['상자를 잇는다 (0..* 대 2)']]
      ],
      src: {t: "['보내는 상자', '받는 상자', '관계']", at: '내용 파일 형식 · relations — 선', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#relations--선'}}},
    {f: 'v_design', id: 'dy1', t: 'bprocess', n: '말 한마디 뒤의 차례', sub: '시퀀스 다이어그램 · 아홉 칸', s: 'done', row: 4, col: 0,
     rep: {k: '동적 모델 · 시퀀스 다이어그램', of: 'uc_create', table: 'seq', img: 'sequence', cap: '시퀀스 다이어그램: 실선은 요청, 점선은 응답',
      p: '"보드 만들어 줘" 한마디 뒤에 누가 누구에게 무엇을 보내는지 시간 순서로 그렸습니다. 4 ~ 7번은 잘못이 0개가 될 때까지 되풀이합니다. 표의 줄을 누르면 순서도에서 그 칸이 켜집니다.',
      src: {t: '엔진이 그린다. index.html이 공용 주소의 엔진(engine/v1/)을 불러와 데이터를 그린다.', at: 'README · 어떻게 동작하나 4번', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_design', id: 'dy2', t: 'bprocess', n: '따라가며 이해한다', sub: '상태 다이어그램 · 전이 열 개', s: 'done', row: 4, col: 1,
     rep: {k: '동적 모델 · 상태 다이어그램', table: 'state', img: 'state', cap: '상태 다이어그램: H는 닫으면 보던 쪽으로 돌아간다는 표시',
      p: '처음 보는 사람이 보드를 누르는 동안 화면이 어떤 상태로 바뀌는지 그렸습니다. 어디서든 Esc를 누르면 보던 쪽으로 돌아옵니다.',
      rows: [
       ['시작', '보드를 연다', '—', '앞면 보기'],
       ['보는 중', '상자를 누름', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤'],
       ['상자를 비춤', '다른 상자', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤'],
       ['상자를 비춤', '빈 곳을 누름 · Esc', '—', '보던 쪽(H)'],
       ['보는 중', '흐름 따라가기를 누름', ['걸음의 창으로', '설명을 띄운다'], '따라가기 중'],
       ['따라가기 중', '다음 · 이전', ['걸음의 창으로', '설명을 띄운다'], '따라가기 중'],
       ['따라가기 중', '닫기 · Esc', '—', '보던 쪽(H)'],
       ['따라가기 중', '상자를 누름', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤'],
       ['앞면 보기', '만드는 사람', '—', '뒷면 보기'],
       ['뒷면 보기', '처음 보는 사람', '—', '앞면 보기']
      ],
      src: {t: '끌어서 이동 · Ctrl/⌘ + 휠 확대 · 상자를 누르면 상세 설명', at: '공용 엔진 · 화면 아래 안내', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    // =========================================================================
    // 12/1 더함 · 동적 그림 1: v_flow (흐름 — 번호 차례)
    // =========================================================================
    {f: 'v_flow', id: 'fl_check', t: 'acomp', n: '틀린 곳 찾는 도구', sub: '4 · 잘못이 0개가 될 때까지 고친다', d: '브라우저 없이 내용 파일을 읽어 빠진 칸 · 틀린 id · 어려운 말을 알린다.', s: 'done', row: 0, col: 2, see: 'ac_check'},
    {f: 'v_flow', id: 'fl_user', t: 'bactor', n: '쓰는 사람', sub: '1 · "보드 만들어 줘"라고 말한다', d: '프로젝트 폴더에서 Claude Code에 한마디 한다.', s: 'done', row: 1, col: 0, see: 'ba_builder'},
    {f: 'v_flow', id: 'fl_skill', t: 'acomp', n: 'Claude 스킬', sub: '2 · 코드와 문서를 읽는다', d: '절차서대로 앞면부터 쓰고, 코드에 있는 것만 칸에 옮긴다.', s: 'done', row: 1, col: 1, see: 'ac_skill'},
    {f: 'v_flow', id: 'fl_data', t: 'dobject', n: '보드 내용 파일', sub: '3 · board-data.js 한 파일에 쓴다', d: '보드의 모든 칸이 이 파일 하나에 있다. 고칠 때도 이 파일만 고친다.', s: 'done', row: 1, col: 2, see: 'do_bdata'},
    {f: 'v_flow', id: 'fl_engine', t: 'syssw', n: '그림을 그려 주는 엔진', sub: '5 · 공용 주소에서 받아 그린다', d: '보드 틀이 엔진을 공용 주소에서 불러온다. 엔진이 좋아지면 보드도 저절로 바뀐다.', s: 'done', row: 1, col: 3, see: 'ac_engine'},
    {f: 'v_flow', id: 'fl_screen', t: 'aiface', n: '무한 보드 화면', sub: '6 · 앞면 · 뒷면을 오가며 본다 → 고칠 곳이 있으면 다시 1로', d: '브라우저에 보드가 뜬다. 처음 보는 사람 / 만드는 사람 전환으로 두 쪽을 오간다.', s: 'done', row: 2, col: 0, span: 4, see: 'ac_canvas'},

    // =========================================================================
    // 동적 그림 2: v_proc (절차 — 만들기 · 고치기 · 꺼내기, 판단 · 금지)
    // =========================================================================
    {f: 'v_proc', id: 'pm_start', t: 'bevent', n: '"보드 만들어 줘"', sub: '만들기 · 시작', s: 'done', row: 1, col: 0},
    {f: 'v_proc', id: 'pe_start', t: 'bevent', n: '코드나 요구가 바뀜', sub: '고치기 · 훅 메모', s: 'done', row: 1, col: 2},
    {f: 'v_proc', id: 'pu_start', t: 'bevent', n: '묶은 한 파일만 있다', sub: '꺼내기', s: 'done', row: 1, col: 4},

    {f: 'v_proc', id: 'pm_q1', t: 'assessment', n: '내용 파일이 이미 있나?', sub: '판단', row: 2, col: 0},
    {f: 'v_proc', id: 'pm_y1', t: 'bprocess', n: '고치기로 간다', sub: '예 →', s: 'done', row: 2, col: 1},
    {f: 'v_proc', id: 'pe_q1', t: 'assessment', n: '요구가 바뀌었나?', sub: '판단', row: 2, col: 2},
    {f: 'v_proc', id: 'pe_y1', t: 'bprocess', n: '요구 상자부터 고친다', sub: '예 → 영향 보기', s: 'done', row: 2, col: 3},
    {f: 'v_proc', id: 'pu_s1', t: 'bprocess', n: '내용 파일을 꺼낸다', sub: 'unpack → board-data.js', s: 'done', row: 2, col: 4},

    {f: 'v_proc', id: 'pm_s1', t: 'bprocess', n: '자리를 정하고 틀 복사', sub: 'docs/board/ 에 두 파일', s: 'done', row: 3, col: 0},
    {f: 'v_proc', id: 'pm_no1', t: 'course', n: '금지 · 엔진 파일 고치기', sub: '공용 주소에서만', row: 3, col: 1},
    {f: 'v_proc', id: 'pe_s1', t: 'bprocess', n: '바뀐 칸만 다시 읽는다', sub: '바뀜 표시를 단다', s: 'done', row: 3, col: 2},
    {f: 'v_proc', id: 'pu_s2', t: 'bprocess', n: '내용 파일을 고친다', sub: '엔진은 그대로', s: 'done', row: 3, col: 4},

    {f: 'v_proc', id: 'pm_s2', t: 'bprocess', n: '앞면부터 쓰고 뒷면', sub: '한 장 · 차례 → 객체', s: 'done', row: 4, col: 0},
    {f: 'v_proc', id: 'pm_no2', t: 'course', n: '금지 · 코드에 없는 것', sub: '모르면 "아직"', row: 4, col: 1},
    {f: 'v_proc', id: 'pe_q2', t: 'assessment', n: '기능이 바뀌었나?', sub: '판단', row: 4, col: 2},
    {f: 'v_proc', id: 'pe_y2', t: 'bprocess', n: '앞면도 같이 고친다', sub: '예 → 옛 그림 없게', s: 'done', row: 4, col: 3},

    {f: 'v_proc', id: 'pm_q2', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 0},
    {f: 'v_proc', id: 'pm_n2', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 1},
    {f: 'v_proc', id: 'pe_q3', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 2},
    {f: 'v_proc', id: 'pe_n3', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 3},
    {f: 'v_proc', id: 'pu_q', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 4},
    {f: 'v_proc', id: 'pu_n', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 5},

    {f: 'v_proc', id: 'pm_end', t: 'bevent', n: '열어 보고 5초 시험', sub: '끝 · 통과는 사람이 정한다', s: 'done', row: 6, col: 0},
    {f: 'v_proc', id: 'pe_end', t: 'bevent', n: '바뀐 곳을 알린다', sub: '끝 · 경고도 함께', s: 'done', row: 6, col: 2},
    {f: 'v_proc', id: 'pu_end', t: 'bevent', n: '다시 묶어 같은 주소로', sub: '끝 · 저절로 안 바뀜', s: 'done', row: 6, col: 4},
    {f: 'v_proc', id: 'pu_no', t: 'course', n: '금지 · 새 주소로 올리기', sub: '메모가 끊긴다', row: 6, col: 5},

    // =========================================================================
    // 동적 그림 3: v_usecase (유즈케이스 — 누가 무엇을, 아래에 순서도 둘)
    // =========================================================================
    {f: 'v_usecase', id: 'vu_first', t: 'bactor', n: '처음 보는 사람', sub: '사용자 · 기획자', d: '코드를 몰라도 무엇이고 누구를 돕는지 알고 싶다.', s: 'done', row: 1, col: 0, see: 'ba_viewer'},
    {f: 'v_usecase', id: 'vu_eval', t: 'bactor', n: '평가자', sub: '발표 · 과목 평가', d: '요구한 항목이 어디에 답해져 있는지 맞춰 보고 싶다.', s: 'done', row: 1, col: 1, see: 'ba_viewer'},
    {f: 'v_usecase', id: 'vu_new', t: 'bactor', n: '새 팀원', sub: '이어받아 고칠 사람', d: '어디서부터 읽고 무엇을 하지 말아야 하는지 알고 싶다.', s: 'done', row: 1, col: 2, see: 'ba_builder'},
    {f: 'v_usecase', id: 'vu_maker', t: 'bactor', n: '만드는 사람', sub: '개발하는 사람 · 그리는 AI', d: '말 한마디로 보드를 만들고, 코드가 바뀌면 그 칸만 고치고 싶다.', s: 'done', row: 1, col: 3, see: 'ba_builder'},
    {f: 'v_usecase', id: 'vu_w1', t: 'bservice', n: '5초 안에 무엇인지 안다', s: 'done', row: 2, col: 0},
    {f: 'v_usecase', id: 'vu_w2', t: 'bservice', n: '요구와 근거를 맞춰 본다', s: 'done', row: 2, col: 1},
    {f: 'v_usecase', id: 'vu_w3', t: 'bservice', n: '길을 따라가며 익힌다', s: 'done', row: 2, col: 2},
    {f: 'v_usecase', id: 'vu_w4', t: 'bservice', n: '말 한마디로 만들고 고친다', s: 'done', row: 2, col: 3},
    {f: 'v_usecase', id: 'vu_o1', t: 'aiface', n: '앞면 한 장 그림', sub: '흐름 · 구성과 위치', s: 'done', row: 5, col: 0, see: 'v_arch'},
    {f: 'v_usecase', id: 'vu_o2', t: 'aiface', n: '과목 요구 대응표', sub: '판단 차트 · 근거', s: 'done', row: 5, col: 1, see: 'v_course_plan'},
    {f: 'v_usecase', id: 'vu_o3', t: 'aiface', n: '흐름 따라가기 · 절차', sub: '객체 지도로 이어진다', s: 'done', row: 5, col: 2, see: 'v_proc'},
    {f: 'v_usecase', id: 'vu_o4', t: 'aiface', n: '절차서와 틀린 곳 찾는 도구', sub: '만들기 · 고치기 절차', s: 'done', row: 5, col: 3, see: 'ac_skill'},

    // =========================================================================
    // 정적 그림: v_place (구성과 위치 — 묶음 상자 · 범례)
    // =========================================================================
    {f: 'v_place', id: 'ps_user', t: 'bactor', n: '쓰는 사람', sub: '보드를 만들고 본다', s: 'done', row: 1, col: 0, see: 'ba_builder'},
    {f: 'v_place', id: 'ps_mac', t: 'node', n: '내 컴퓨터 · 쓰는 사람', d: '쓰는 사람이 손대는 곳', s: 'done', row: 3, col: 0, span: 4, kids: ['ps_plugin', 'ps_proj', 'ps_browser'], chain: false},
    {f: 'v_place', id: 'ps_plugin', t: 'acomp', n: 'Claude Code 플러그인', sub: '스킬 · 훅 · 점검 명령', d: '설치하면 스킬과 "보드도 다시 보라" 훅이 함께 켜진다.', s: 'done', see: 'ac_skill'},
    {f: 'v_place', id: 'ps_proj', t: 'dobject', n: '프로젝트의 보드 폴더', sub: 'docs/board/ · 틀과 내용 두 파일', d: '틀(index.html)과 내용(board-data.js). 엔진은 여기 없다.', s: 'done', see: 'do_bdata'},
    {f: 'v_place', id: 'ps_browser', t: 'aiface', n: '브라우저의 보드 화면', sub: '보기 기억은 이 브라우저에만', s: 'done', see: 'ac_canvas'},
    {f: 'v_place', id: 'ps_admin', t: 'brole', n: '관리자', sub: '엔진 · 스킬을 고친다', s: 'done', row: 4, col: 3, see: 'node_cdn'},
    {f: 'v_place', id: 'ps_repo', t: 'node', n: '공개 저장소 · 관리자 전용', d: 'GitHub · 관리자만 고친다', s: 'done', row: 5, col: 0, span: 4, kids: ['ps_skillsrc', 'ps_enginesrc', 'ps_ci', 'ps_ab'], chain: false},
    {f: 'v_place', id: 'ps_skillsrc', t: 'artifact', n: '스킬 원본', sub: 'skills/archi-board/', s: 'done', see: 'ac_skill'},
    {f: 'v_place', id: 'ps_enginesrc', t: 'artifact', n: '엔진 원본', sub: 'engine/v1/', s: 'done', see: 'ac_engine'},
    {f: 'v_place', id: 'ps_ci', t: 'artifact', n: '자동 점검', sub: '올릴 때마다 보드 둘을 점검', s: 'done', see: 'node_cdn'},
    {f: 'v_place', id: 'ps_ab', t: 'artifact', n: '보조 도구 내려받기', sub: '코드는 rust/ 에 · 배포본은 아직', s: 'todo'},
    {f: 'v_place', id: 'ps_pages', t: 'node', n: '공개 주소 · 관리자 전용', d: 'GitHub Pages', s: 'done', row: 7, col: 0, span: 2, kids: ['ps_engineurl', 'ps_v2'], chain: false},
    {f: 'v_place', id: 'ps_engineurl', t: 'tservice', n: '엔진 공용 주소', sub: 'engine/v1/ · 모든 보드가 불러간다', s: 'done', see: 'node_cdn'},
    {f: 'v_place', id: 'ps_v2', t: 'tservice', n: '엔진 v2', sub: '형식이 바뀔 때만 따로 낸다', s: 'todo'},
    {f: 'v_place', id: 'ps_claude', t: 'node', n: 'claude.ai', d: '올리면 생기는 곳', s: 'done', row: 7, col: 2, span: 2, kids: ['ps_art'], chain: false},
    {f: 'v_place', id: 'ps_art', t: 'aiface', n: 'claude.ai에 올린 보드', sub: '묶은 한 파일 · 메모는 여기 db에', s: 'done', see: 'art_single'},
    {f: 'v_place', id: 'ps_legend', t: 'resource', n: '읽는 법', d: '범례', row: 8, col: 0, span: 4, kids: ['lg_user', 'lg_admin', 'lg_todo'], chain: false},
    {f: 'v_place', id: 'lg_user', t: 'aiface', n: '쓰는 사람이 보는 것', sub: '파랑', s: 'done'},
    {f: 'v_place', id: 'lg_admin', t: 'artifact', n: '관리자 전용', sub: '초록 · 쓰는 사람은 읽기만', s: 'done'},
    {f: 'v_place', id: 'lg_todo', t: 'artifact', n: '아직 안 지은 것', sub: '점선 · "아직" 표', s: 'todo'},

    // =========================================================================
    // 데이터 흐름: v_dataflow (데이터가 움직이는 길)
    // =========================================================================
    {f: 'v_dataflow', id: 'df_src', t: 'bobject', n: '프로젝트 코드 · 문서', sub: '읽기만 · 고치지 않는다', s: 'done', row: 1, col: 0},
    {f: 'v_dataflow', id: 'df_req', t: 'bobject', n: '요구 문서', sub: 'PRD · README의 요구 번호', s: 'done', row: 1, col: 1},
    {f: 'v_dataflow', id: 'df_xml', t: 'bobject', n: '다른 도구의 그림', sub: '그림 도구끼리 주고받는 파일', s: 'done', row: 1, col: 4},
    {f: 'v_dataflow', id: 'df_skill', t: 'acomp', n: 'Claude 스킬', sub: '읽고 칸을 채운다', s: 'done', row: 4, col: 0, span: 2, see: 'ac_skill'},
    {f: 'v_dataflow', id: 'df_check', t: 'acomp', n: '틀린 곳 찾는 도구', sub: '읽기만 · 잘못과 경고를 알린다', s: 'done', row: 4, col: 2, see: 'ac_check'},
    {f: 'v_dataflow', id: 'df_engine', t: 'syssw', n: '그림을 그려 주는 엔진', sub: '읽어서 그린다', s: 'done', row: 4, col: 3, see: 'ac_engine'},
    {f: 'v_dataflow', id: 'df_port', t: 'acomp', n: '내보내기 · 가져오기', sub: '그림 파일 · 계획서 초안', d: '내용 파일을 읽어 마크다운 그림 · 교환 파일 · 계획서와 분석서 초안으로 바꾼다.', s: 'done', row: 4, col: 4, ch: '12/1 · 계획서 뽑기를 더함'},
    {f: 'v_dataflow', id: 'df_data', t: 'dobject', n: '보드 내용 파일', sub: 'board-data.js · 쓰는 곳은 여기 하나', s: 'done', row: 6, col: 0, span: 2, see: 'do_bdata'},
    {f: 'v_dataflow', id: 'df_single', t: 'dobject', n: '묶은 한 파일', sub: '엔진까지 넣은 html', s: 'done', row: 6, col: 2, see: 'art_single'},
    {f: 'v_dataflow', id: 'df_pref', t: 'dobject', n: '보기 기억', sub: '고른 쪽을 이 브라우저에만 남긴다', s: 'done', row: 7, col: 4},
    {f: 'v_dataflow', id: 'df_out', t: 'dobject', n: '내보낸 파일', sub: '그림 · 교환 파일 · 계획서 초안', d: '계획서 초안에는 창 사진이 들어가고, 보드에 없는 칸은 "아직"으로 남는다.', s: 'done', row: 6, col: 4, ch: '12/1 · 계획서 · 분석서 초안과 창 사진이 더해짐'},
    {f: 'v_dataflow', id: 'df_art', t: 'aiface', n: 'claude.ai에 올린 보드', sub: '메모는 거기 db에만 남는다', s: 'done', row: 7, col: 2, see: 'art_single'},
    {f: 'v_dataflow', id: 'df_screen', t: 'aiface', n: '보드 화면', sub: '앞면 · 뒷면', s: 'done', row: 7, col: 3, see: 'ac_canvas'},

    // =========================================================================
    // 과목 요구 1: v_course_plan (SW공학 과목 텀 프로젝트 · 프로젝트 관리 계획서 항목 → 보드 칸)
    // =========================================================================
    {f: 'v_course_plan', id: 'cp_r1', t: 'requirement', n: '개요와 목표', sub: '계획서 1.2 · 1.3', no: '계획서 1.2 · 1.3', accept: '무엇을 누구에게 왜 만드는지 한 장으로 보인다.', verify: 'inspection', s: 'done', row: 1, col: 0},
    {f: 'v_course_plan', id: 'cp_a1', t: 'aiface', n: '앞면 한 장 그림', sub: '목표 · 원칙 띠와 누가 쓰나 띠', s: 'done', row: 1, col: 1, span: 2, see: 'v_arch'},
    {f: 'v_course_plan', id: 'cp_r2', t: 'requirement', n: '개발 절차 모형', sub: '계획서 2.1', no: '계획서 2.1', accept: '만드는 차례가 단계로 보인다.', verify: 'inspection', s: 'done', row: 2, col: 0},
    {f: 'v_course_plan', id: 'cp_a2', t: 'aiface', n: '말 한마디에서 완성까지', sub: '차례 사슬 · 순환 고리 · 절차 순서도', s: 'done', row: 2, col: 1, span: 2, see: 'v_bpmn'},
    {f: 'v_course_plan', id: 'cp_r3', t: 'requirement', n: 'WBS와 개발 일정', sub: '계획서 2.2 · 2.4', no: '계획서 2.2 · 2.4', accept: '일의 묶음과 시기가 막대로 보인다.', verify: 'inspection', s: 'part', row: 3, col: 0},
    {f: 'v_course_plan', id: 'cp_a3', t: 'aiface', n: '만드는 순서 간트', sub: '시기 × 일 막대 · 일을 쪼갠 나무 모양은 없음', s: 'part', row: 3, col: 1, span: 2, see: 'roadmap'},
    {f: 'v_course_plan', id: 'cp_r4', t: 'requirement', n: '팀 구조와 역할', sub: '계획서 3.1 · 3.2', no: '계획서 3.1 · 3.2', accept: '누가 무엇을 맡는지 보인다.', verify: 'inspection', s: 'part', row: 4, col: 0},
    {f: 'v_course_plan', id: 'cp_a4', t: 'aiface', n: '누가 와서 무엇을 하나', sub: '역할 넷 · 사람 이름과 담당은 적지 않음', s: 'part', row: 4, col: 1, span: 2, see: 'v_usecase'},
    {f: 'v_course_plan', id: 'cp_r5', t: 'requirement', n: '변경 · 산출물 관리', sub: '계획서 4.2 · 4.3', no: '계획서 4.2 · 4.3', accept: '바뀐 곳과 다시 볼 곳을 찾을 수 있다.', verify: 'demonstration', s: 'done', row: 5, col: 0},
    {f: 'v_course_plan', id: 'cp_a5', t: 'aiface', n: '고치기 절차 · 바뀜 표시', sub: '영향 보기 · 올릴 때 자동 점검', s: 'done', row: 5, col: 1, span: 2, see: 'v_proc'},
    {f: 'v_course_plan', id: 'cp_r6', t: 'requirement', n: '개발 환경', sub: '계획서 5.1 ~ 5.3', no: '계획서 5.1 ~ 5.3', accept: '무엇이 어디서 도는지 보인다.', verify: 'inspection', s: 'part', row: 6, col: 0},
    {f: 'v_course_plan', id: 'cp_a6', t: 'aiface', n: '무엇이 어디에 있나', sub: '소프트웨어 자리는 있음 · 하드웨어 사양은 없음', s: 'part', row: 6, col: 1, span: 2, see: 'v_place'},
    {f: 'v_course_plan', id: 'cp_r7', t: 'requirement', n: '산출물 · 작성일 · 담당자', sub: '계획서 6.1 · 6.2', no: '계획서 6.1 · 6.2', accept: '산출물마다 날짜와 담당이 보인다.', verify: 'inspection', s: 'part', row: 7, col: 0},
    {f: 'v_course_plan', id: 'cp_a7', t: 'aiface', n: '구성과 위치 · 데이터 흐름', sub: '무엇 · 어디는 있음 · 날짜와 담당은 없음', s: 'part', row: 7, col: 1, span: 2, see: 'v_dataflow'},
    {f: 'v_course_plan', id: 'cp_r8', t: 'requirement', n: '리스크 관리', sub: '계획서 7.1', no: '계획서 7.1', accept: '걱정되는 곳과 대응이 보인다.', verify: 'analysis', s: 'todo', row: 8, col: 0},
    {f: 'v_course_plan', id: 'cp_a8', t: 'aiface', n: '걱정되는 곳 차트', sub: '걱정되는 정도를 매긴 차트가 아직 없다', s: 'todo', row: 8, col: 1, span: 2, see: 'v_insight'},
    {f: 'v_course_plan', id: 'cp_r9', t: 'requirement', n: '팀 미팅 계획', sub: '계획서 4.1', no: '계획서 4.1', accept: '언제 누가 모여 무엇을 정하는지 보인다.', verify: 'inspection', s: 'todo', row: 9, col: 0},
    {f: 'v_course_plan', id: 'cp_a9', t: 'aiface', n: '답하는 칸 없음', sub: '회의 계획은 계획서에 따로 쓴다', s: 'todo', row: 9, col: 1, span: 2},

    // =========================================================================
    // 과목 요구 2: v_course_req (요구사항 분석서 항목 → 보드 칸)
    // =========================================================================
    {f: 'v_course_req', id: 'cr_r1', t: 'requirement', n: '문맥도와 유즈케이스 그림', sub: '분석서 2.1', no: '분석서 2.1', accept: '행위자와 그들이 하는 일이 한 장에 보인다.', verify: 'inspection', s: 'done', row: 1, col: 0},
    {f: 'v_course_req', id: 'cr_a1', t: 'aiface', n: '누가 와서 무엇을 하나', sub: '행위자 넷 · 하고 싶은 일 · 여는 칸', s: 'done', row: 1, col: 1, span: 2, see: 'v_usecase'},
    {f: 'v_course_req', id: 'cr_r2', t: 'requirement', n: '유즈케이스 설명', sub: '분석서 2.2', no: '분석서 2.2', accept: '유즈케이스마다 차례와 갈래가 글로 보인다.', verify: 'inspection', s: 'done', row: 2, col: 0},
    {f: 'v_course_req', id: 'cr_a2', t: 'aiface', n: '유저 스토리 장면', sub: '순서도 칸을 누르면 누가 · 왜 · 갈래', s: 'done', row: 2, col: 1, span: 2, see: 'arch_4tier'},
    {f: 'v_course_req', id: 'cr_r3', t: 'requirement', n: '정적 분석 · CRC 카드', sub: '분석서 3.1 · 3.2', no: '분석서 3.1 · 3.2', accept: '부품마다 맡은 일과 함께 일하는 부품이 보인다.', verify: 'inspection', s: 'done', row: 3, col: 0},
    {f: 'v_course_req', id: 'cr_a3', t: 'aiface', n: '객체 지도 카드', sub: '맡은 일 · 부르는 것 = 책임 · 협력', s: 'done', row: 3, col: 1, span: 2, see: 'objects'},
    {f: 'v_course_req', id: 'cr_r4', t: 'requirement', n: '동적 분석', sub: '분석서 3.3', no: '분석서 3.3', accept: '유즈케이스마다 부품 사이 차례가 보인다.', verify: 'inspection', s: 'done', row: 4, col: 0},
    {f: 'v_course_req', id: 'cr_a4', t: 'aiface', n: '유즈케이스 순서도', sub: '세로 줄 × 차례 · 흐름 · 절차 그림', s: 'done', row: 4, col: 1, span: 2, see: 'v_usecase'},
    {f: 'v_course_req', id: 'cr_r5', t: 'requirement', n: '인터페이스 분석', sub: '분석서 4', no: '분석서 4', accept: '사람이 만나는 화면과 입구가 보인다.', verify: 'inspection', s: 'part', row: 5, col: 0},
    {f: 'v_course_req', id: 'cr_a5', t: 'aiface', n: '화면 띠 · 상세 부품', sub: '전환 띠 · 보드 · 옆 칸 · 화면 사진은 없음', s: 'part', row: 5, col: 1, span: 2, see: 'arch_4tier'},
    {f: 'v_course_req', id: 'cr_r6', t: 'requirement', n: '제약사항', sub: '분석서 5', no: '분석서 5', accept: '지켜야 할 규칙이 보인다.', verify: 'inspection', s: 'done', row: 6, col: 0},
    {f: 'v_course_req', id: 'cr_a6', t: 'aiface', n: '지키는 원칙 · 금지 칸', sub: '쉬운 말 · 25상자 · 코드에 있는 것만', s: 'done', row: 6, col: 1, span: 2, see: 'v_method'},
    {f: 'v_course_req', id: 'cr_r7', t: 'requirement', n: '요구사항 추적표', sub: '분석서 6', no: '분석서 6', accept: '요구마다 채우는 칸과 다시 볼 곳이 보인다.', verify: 'demonstration', s: 'done', row: 7, col: 0},
    {f: 'v_course_req', id: 'cr_a7', t: 'aiface', n: '이 대응표 · 영향 보기', sub: '요구 → 칸 · 바뀌면 다시 볼 곳', s: 'done', row: 7, col: 1, span: 2, see: 'v_course_plan'},

    // =========================================================================
    // 1. 앞면 창 1: v_arch (유저층 · UI · 기능 · 인프라 4계층 한 장 그림) — 20개 상자, 쉬운 말
    // =========================================================================
    // 띠 0: 목표 · 원칙 (row: 0)
    {f: 'v_arch', id: 'va_goal', t: 'goal', n: '말 한마디로 그림 한 장', sub: '구조를 설명하는 문서를 따로 쓰지 않는다', d: '코드를 읽어 누구나 둘러볼 수 있는 보드 한 장을 만든다.', row: 0, col: 0, see: 'g_oneword'},
    {f: 'v_arch', id: 'va_pr1', t: 'principle', n: '5초 안에 알아본다', sub: '처음 보는 사람에게는 쉬운 말로', d: '처음 보는 사람이 보는 앞면과 만드는 사람이 보는 뒷면을 나눈다.', row: 0, col: 1, see: 'pr_dual'},
    {f: 'v_arch', id: 'va_pr2', t: 'principle', n: '코드에 있는 것만 그린다', sub: '짐작하지 않고 근거를 적는다', d: '코드에서 확인한 것만 적고, 매긴 값에는 기준과 근거를 함께 적는다.', row: 0, col: 2, see: 'pr_fact'},
    {f: 'v_arch', id: 'va_cap', t: 'capability', n: '다시 만들지 않아도 좋아진다', sub: '그려 주는 엔진은 한 곳에서 고친다', d: '보드가 엔진을 공용 주소에서 받아 오므로, 엔진을 고치면 이미 만든 보드도 함께 좋아진다.', row: 0, col: 3, see: 'ac_engine'},

    // 띠 1: 1계층 · 유저층 (row: 1)
    {f: 'v_arch', id: 'va_u_view', t: 'bactor', n: '처음 보는 사람', sub: '기획자 · 평가자 · 새 팀원', d: '코드는 모르지만 무엇이고 어떻게 도는지 빨리 알고 싶은 사람.', row: 1, col: 0, see: 'ba_viewer'},
    {f: 'v_arch', id: 'va_u_build', t: 'bactor', n: '만드는 사람', sub: '코드를 쓰고 고치는 사람', d: '부품이 어디 있고 무엇과 이어졌는지 보며 개발하는 사람.', row: 1, col: 1, see: 'ba_builder',
     rep: {k: '기능적 모델 · 액터', of: ['ba_builder', 'vu_maker'], img: 'usecase-create', cap: '유스케이스 다이어그램: 만드는 사람이 주 액터인 기능',
      p: '보드를 만들고 고치는 사람입니다. 손으로 그리는 대신 말 한마디로 보드를 받고, 코드가 바뀌면 바뀐 칸만 고치고 싶어 합니다.',
      src: {t: '보드는 두 사람이 본다. 처음 보는 사람(사용자 · 평가자 · 새 팀원)과 만드는 사람(개발자)이다.', at: '앞면 만드는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md'}}},
    {f: 'v_arch', id: 'va_u_agent', t: 'bactor', n: '그리는 AI', sub: '절차를 따라 보드를 그린다', d: '코드를 읽고, 보드 내용을 적고, 틀린 곳이 없을 때까지 고치는 Claude.', row: 1, col: 2, see: 'ba_agent'},
    {f: 'v_arch', id: 'va_u_maint', t: 'brole', n: '엔진을 돌보는 사람', sub: '엔진과 점검 규칙을 고친다', d: '이미 만든 보드가 깨지지 않게 엔진과 점검기를 고치는 사람.', row: 1, col: 3, see: 'node_cdn'},

    // 띠 2: 2계층 · 사용자 인터페이스 (row: 2)
    {f: 'v_arch', id: 'va_ui_sw', t: 'aiface', n: '보는 사람 고르기', sub: '처음 보는 사람 · 만드는 사람', d: '누가 보느냐에 따라 필요한 창과 단추만 보여 주는 위쪽 띠.', row: 2, col: 0, see: 'ac_shell'},
    {f: 'v_arch', id: 'va_ui_cv', t: 'aiface', n: '끝없이 넓은 보드', sub: '끌어서 옮기고 키워서 본다', d: '멀리서는 창 제목이, 가까이서는 상자와 선이 보인다. 왼쪽 아래 작은 지도로 자리를 안다.', row: 2, col: 1, see: 'ac_canvas'},
    {f: 'v_arch', id: 'va_ui_pn', t: 'aiface', n: '눌러서 자세히 보기', sub: '설명 · 순서 · 차트가 옆 칸에 나온다', d: '상자를 누르면 설명과 이어진 것이 나오고, 순서도를 한 칸씩 따라간다.', row: 2, col: 2, see: 'ac_panel'},
    {f: 'v_arch', id: 'va_ui_new', t: 'aiface', n: '발표하며 보여 주기', sub: '창을 한 장씩 넘긴다', d: '처음 온 사람을 차례로 안내하고, 발표할 때는 지금 창만 크게 보인다.', s: 'done', row: 2, col: 3, see: 'ac_panel'},

    // 띠 3: 3계층 · 기능 (BPMN 프로세스 사슬, row: 3)
    {f: 'v_arch', id: 'va_ev', t: 'bevent', n: '"보드 만들어 줘"', sub: '말 한마디로 시작', d: '새로 만들거나 고쳐 달라고 말하면 시작된다.', row: 3, col: 0, see: 'be_req'},
    {f: 'v_arch', id: 'va_proc', t: 'bprocess', n: '보드가 만들어지는 차례', row: 3, col: 1, span: 3, kids: ['va_p1', 'va_p2', 'va_p3', 'va_p4'], see: 'bpmn_loop'},
    {f: 'v_arch', id: 'va_p1', t: 'bprocess', n: '쉬운 그림부터', d: '누가 쓰는지 정하고, 네 질문에 답하는 앞면 그림을 먼저 그린다.', see: 'bp_front'},
    {f: 'v_arch', id: 'va_p2', t: 'bprocess', n: '코드 읽기', d: '부품 → 오가는 길 → 데이터 → 매길 값 차례로, 코드에 있는 것만 모은다.', see: 'bp_read'},
    {f: 'v_arch', id: 'va_p3', t: 'bprocess', n: '적고 틀린 곳 찾기', d: '내용 파일을 쓰고, 점검기가 틀린 곳을 0개라고 할 때까지 고친다.', see: 'bp_check'},
    {f: 'v_arch', id: 'va_p4', t: 'bprocess', n: '열어서 확인', d: '브라우저로 열어, 처음 보는 사람이 5초 안에 알아보는지 본다.', see: 'bp_serve'},

    // 띠 5: 4계층 · 인프라 · 엔진 (row: 5)
    {f: 'v_arch', id: 'va_in_sk', t: 'acomp', n: '보드 그리는 절차서', sub: '누구에게 · 무엇을 · 어떻게 적나', d: 'AI가 보드를 만들 때 따르는 차례와 규칙을 적은 글(SKILL.md).', row: 5, col: 0, see: 'ac_skill'},
    {f: 'v_arch', id: 'va_in_ck', t: 'acomp', n: '틀린 곳 찾는 도구', sub: '빠진 칸 · 끊긴 선 · 어려운 말', d: '보드를 열지 않고도 잘못 적은 곳을 찾아 알려 준다(check.mjs).', row: 5, col: 1, see: 'ac_check'},
    {f: 'v_arch', id: 'va_in_en', t: 'acomp', n: '그림을 그려 주는 엔진', sub: '상자 · 선 · 차트를 그린다', d: '내용 파일을 읽어 보드를 그린다. 모든 보드가 같은 엔진을 받아 쓴다.', row: 5, col: 2, see: 'ac_engine'},
    {f: 'v_arch', id: 'va_in_cd', t: 'node', n: '한 파일로 묶어 올리기', sub: '인터넷 없이도 열린다', d: '엔진과 내용을 파일 하나로 묶는다. 인터넷이 없어도, claude.ai에 올려도 열린다.', row: 5, col: 3, see: 'ac_bundle'},

    // =========================================================================
    // 2. 앞면 창 2: v_bpmn (BPMN 종단간 실행 사슬) — 16개 상자, 쉬운 말
    // =========================================================================
    // 띠 1: 참여 주체 (row: 1)
    {f: 'v_bpmn', id: 'vb_u1', t: 'bactor', n: '부탁하는 사람', sub: '말로 시키고 완성된 보드를 본다', d: '보드를 만들어 달라고 말하고, 다 되면 둘러보고 발표하는 사람.', row: 1, col: 0, see: 'ba_viewer'},
    {f: 'v_bpmn', id: 'vb_u2', t: 'bactor', n: '그리는 AI', sub: '코드를 읽고 적고 확인한다', d: '절차서를 따라 코드를 읽고 보드 내용을 쓰고 고치는 Claude.', row: 1, col: 2, see: 'ba_agent'},
    {f: 'v_bpmn', id: 'vb_u3', t: 'bactor', n: '처음 보는 사람', sub: '5초 안에 알아보는지 본다', d: '보드를 처음 열어 무엇인지 알아보는 평가자 · 새 팀원.', row: 1, col: 4, see: 'ba_viewer'},

    // 띠 3: BPMN 핵심 차례 (row: 3)
    {f: 'v_bpmn', id: 'vb_start', t: 'bevent', n: '설치하고 말한다', sub: '두 줄 설치 · 말 한마디', d: '플러그인을 설치하고 "보드 만들어 줘"라고 말하면 시작된다.', row: 3, col: 0, see: 'be_req'},
    {f: 'v_bpmn', id: 'vb_chain', t: 'bprocess', n: '처음부터 끝까지 다섯 걸음', row: 3, col: 1, span: 4, kids: ['vb_s1', 'vb_s2', 'vb_s3', 'vb_s4', 'vb_s5'], see: 'bpmn_loop'},
    {f: 'v_bpmn', id: 'vb_s1', t: 'bprocess', n: '볼 사람 정하고 앞면부터', d: '누가 볼지 한 줄로 정하고, 한 장 그림과 차례 그림을 쉬운 말로 먼저 그린다.', see: 'bp_front'},
    {f: 'v_bpmn', id: 'vb_s2', t: 'bprocess', n: '부품 · 길 · 데이터 모으기', d: '시작점부터 부품, 오가는 순서, 데이터가 놓이는 곳을 코드에서 찾는다.', see: 'bp_read'},
    {f: 'v_bpmn', id: 'vb_s3', t: 'bprocess', n: '적고 틀린 곳 찾기', d: '내용 파일을 쓰고, 점검기가 틀린 곳을 0개라고 할 때까지 고친다.', see: 'bp_check'},
    {f: 'v_bpmn', id: 'vb_s4', t: 'bprocess', n: '웹이나 한 파일로 열기', d: '공용 엔진을 받아 열거나, 인터넷 없이 여는 한 파일로 묶는다.', see: 'bp_serve'},
    {f: 'v_bpmn', id: 'vb_s5', t: 'bprocess', n: '5초 시험 · 바뀐 칸만 고치기', d: '처음 보는 사람에게 5초 보여 보고, 코드가 바뀌면 그 칸만 고친다.', see: 'bp_sync'},

    // 띠 4: 사용자 인터페이스 경험 (row: 4)
    {f: 'v_bpmn', id: 'vb_ui1', t: 'aservice', n: '처음 온 사람 안내', sub: '무엇인지 알리고 설치 명령을 준다', d: '공개된 보드에 처음 들어온 사람에게 쓰는 법을 알려 준다.', s: 'done', row: 4, col: 0, see: 'ui_showcase'},
    {f: 'v_bpmn', id: 'vb_ui2', t: 'aservice', n: '차례로 따라가기', sub: '창을 하나씩 짚어 준다', d: '길을 잃지 않게 아래 단추로 창을 차례대로 보여 준다.', s: 'done', row: 4, col: 2, see: 'ac_panel'},
    {f: 'v_bpmn', id: 'vb_ui3', t: 'aservice', n: '앞면 · 뒷면 바꾸기와 발표', sub: '볼 사람에 맞춰 바꾼다', d: '앞면과 뒷면을 바꾸거나, 발표할 때 창을 한 장씩 넘긴다.', s: 'done', row: 4, col: 4, see: 'ac_panel'},

    // 띠 5: 받쳐 주는 인프라 (row: 5)
    {f: 'v_bpmn', id: 'vb_in1', t: 'tservice', n: '스킬이 저절로 새로워진다', sub: '두 줄 설치 · 자동 업데이트', d: '플러그인 마켓에 올려 두어 새 판이 나오면 저절로 받는다.', row: 5, col: 1, see: 'node_cdn'},
    {f: 'v_bpmn', id: 'vb_in2', t: 'tservice', n: '틀린 곳 찾기 · 다시 꺼내 보기', sub: '열지 않고도 잘못을 찾는다', d: '점검기로 틀린 곳을 찾고, 묶었다 꺼낸 내용이 처음과 같은지 맞춰 본다.', row: 5, col: 2, see: 'ac_check'},
    {f: 'v_bpmn', id: 'vb_in3', t: 'tservice', n: '엔진을 나눠 주는 곳 · 묶기', sub: '온라인은 늘 새것 · 오프라인은 한 파일', d: '공용 주소에서 엔진을 받아 그리고, 인터넷이 없으면 한 파일로 연다.', row: 5, col: 3, see: 'ac_engine'},

    // =========================================================================
    // 3. 앞면 창 3: v_method (모범사례와 방법론 한 장 그림) — 15개 상자, 쉬운 말
    // =========================================================================
    // 띠 0: 풀려는 문제 (row: 0)
    {f: 'v_method', id: 'vm_d1', t: 'driver', n: '문서는 금방 낡는다', sub: '코드는 날마다 바뀐다', d: '사람이 손으로 그린 그림은 바뀌는 코드를 따라가지 못한다.', row: 0, col: 0, see: 'dr_drift'},
    {f: 'v_method', id: 'vm_d2', t: 'driver', n: '보는 사람마다 아는 것이 다르다', sub: '상자만 늘어놓으면 못 알아본다', d: '개발자가 보는 그림은 기획자나 평가자에게 암호처럼 보인다.', row: 0, col: 1, see: 'dr_gap'},
    {f: 'v_method', id: 'vm_d3', t: 'driver', n: 'AI가 지어낸 그림과 점수', sub: '근거가 없으면 믿을 수 없다', d: 'AI가 코드에 없는 부품을 지어내거나 기준 없이 점수를 매길 수 있다.', row: 0, col: 2, see: 'pr_fact'},
    {f: 'v_method', id: 'vm_g1', t: 'goal', n: '누구나 믿고 읽는 보드', sub: '맞고 · 읽기 쉽고 · 고치기 쉽다', d: '코드에 있는 것만 담으면서, 처음 보는 사람과 개발자 모두에게 쓸모 있게.', row: 0, col: 3, see: 'g_oneword'},

    // 띠 0.5: 적용한 표준과 방법론 (row: 0.5)
    {f: 'v_method', id: 'vm_m1', t: 'capability', n: '층으로 나눠 그린다', sub: '왜 · 누가 · 프로그램 · 바탕 기술', d: '왜 만드는지부터 무엇이 받쳐 주는지까지 층마다 나눈다. 표준 이름은 ArchiMate다.', row: 0.5, col: 0, see: 'arch_4tier'},
    {f: 'v_method', id: 'vm_m2', t: 'capability', n: '차례로 이어 그린다', sub: '시작 · 걸음 · 누가 하나', d: '가만히 있는 그림으로는 안 보이는 순서와 갈래를 그린다. 표준 이름은 BPMN과 순서도다.', row: 0.5, col: 1, see: 'bpmn_loop'},
    {f: 'v_method', id: 'vm_m3', t: 'capability', n: '코드에서 찾아 그린다', sub: '시작점 → 오가는 길 → 데이터', d: '코드에 정말 있는 것만 그리고, 아직 없는 것은 점선으로 나눈다.', row: 0.5, col: 2, see: 'ac_skill'},
    {f: 'v_method', id: 'vm_m4', t: 'capability', n: '기준과 근거를 함께 적는다', sub: '셀 수 있는 것은 저절로 센다', d: '매긴 값마다 기준표와 파일 근거를 남겨 누구나 다시 확인하게 한다.', row: 0.5, col: 3, see: 'ac_panel'},

    // 띠 2: UI · UX 모범사례 (row: 2)
    {f: 'v_method', id: 'vm_u1', t: 'bservice', n: '앞면과 뒷면', sub: '쉬운 말 ↔ 자세한 코드', d: '위쪽 단추 하나로 볼 사람에 맞는 쪽으로 바꾼다.', row: 2, col: 0, see: 'ac_shell'},
    {f: 'v_method', id: 'vm_u2', t: 'bservice', n: '멀리선 제목만, 누르면 이어진 것만', sub: '한 번에 볼 만큼만 보인다', d: '멀리서는 큰 제목이 보이고, 상자를 누르면 이어진 것만 밝게 남는다.', row: 2, col: 1, see: 'ac_canvas'},
    {f: 'v_method', id: 'vm_u3', t: 'bservice', n: '처음 온 사람도 바로 쓴다', sub: '쓰는 법 · 설치 명령 · 작은 예시', d: '링크를 열면 무엇인지 알고 바로 해 볼 수 있다.', s: 'done', row: 2, col: 2, see: 'ui_showcase'},
    {f: 'v_method', id: 'vm_u4', t: 'bservice', n: '발표할 때는 한 장씩', sub: '다른 단추는 숨긴다', d: '복잡한 도구를 숨기고 지금 창만 크게 보여 준다.', s: 'done', row: 2, col: 3, see: 'ac_panel'},

    // 띠 3: 품질 보증 차례 (row: 3)
    {f: 'v_method', id: 'vm_q', t: 'bprocess', n: '내보내기 전 세 번 확인', row: 3, col: 0, span: 4, kids: ['vm_q1', 'vm_q2', 'vm_q3'], see: 'ac_check'},
    {f: 'v_method', id: 'vm_q1', t: 'bprocess', n: '틀린 칸 · 어려운 말 찾기', d: '없는 이름, 잘못 이은 선, 앞면에 들어간 코드 말과 긴 글을 저절로 찾는다.', see: 'ac_check'},
    {f: 'v_method', id: 'vm_q2', t: 'bprocess', n: '묶었다 꺼내도 그대로인지', d: '한 파일로 묶었다 다시 꺼낸 내용이 처음과 똑같은지 맞춰 본다.', see: 'ac_bundle'},
    {f: 'v_method', id: 'vm_q3', t: 'bprocess', n: '사람이 하는 5초 시험', d: '처음 보는 사람에게 5초 보여 주고 무엇인지 말할 수 있는지 본다.', see: 'ba_viewer'},

    // =========================================================================
    // 4. 뒷면 창: bpmn_loop (메인 흐름 · BPMN 순환 고리, layout: 'ring')
    // =========================================================================
    {f: 'bpmn_loop', id: 'ba_agent', t: 'bactor', n: '그리는 AI', d: '절차서를 따라 코드를 읽고 보드를 만들고 고치는 Claude.', s: 'done', c: 'skills/archi-board/SKILL.md'},
    {f: 'bpmn_loop', id: 'bp_front', t: 'bprocess', n: '1. 청중 정의 · 앞면 설계', d: '누가 보는지 정의하고 네 질문에 답하는 앞면(한 장 그림 · 차례 그림)을 쉬운 말로 먼저 구성한다.', s: 'done', c: 'skills/archi-board/references/audience.md'},
    {f: 'bpmn_loop', id: 'bp_read', t: 'bprocess', n: '2. 코드 역공학 · 사실 수집', d: '진입점부터 부품 목록 → 유즈케이스 순서도 → 데이터 저장소 순서로 코드에 있는 사실만 수집한다.', s: 'done', c: 'skills/archi-board/references/reading-code.md'},
    {f: 'bpmn_loop', id: 'bp_write', t: 'bprocess', n: '3. 데이터 합성 · 채점', d: 'board-data.js를 쓴다 — 상자 · 지도 · 판단 차트.', s: 'done', c: 'skills/archi-board/references/data-format.md'},
    {f: 'bpmn_loop', id: 'bp_check', t: 'bprocess', n: '4. 적은 내용 점검', d: 'check.mjs를 실행해 ID 누락, 스키마 오류, 순환 그래프, 앞면 코드 용어 경고를 교정한다.', s: 'done', c: 'skills/archi-board/scripts/check.mjs'},
    {f: 'bpmn_loop', id: 'bp_serve', t: 'bprocess', n: '5. 엔진 렌더링 · 5초 시험', d: '공용 엔진이나 단일 파일로 그리고 5초 시험을 본다.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'bpmn_loop', id: 'bp_sync', t: 'bprocess', n: '6. 코드 변경 시 증분 갱신', d: '코드가 바뀌면 전체를 다시 쓰지 않고 변경된 부품·데이터·앞면 칸만 찾아 근거와 함께 고친다.', s: 'done', c: 'skills/archi-board/SKILL.md'},

    // =========================================================================
    // 5. 뒷면 창: arch_4tier (ArchiMate 4계층 상세 아키텍처, layout: 'rows')
    // =========================================================================
    // [동기 층 - mot]
    {f: 'arch_4tier', id: 'dr_drift', t: 'driver', n: '수동 아키텍처 문서의 노후화', d: '코드 변경 속도를 수기 문서가 따라잡지 못해 설계도와 실제 코드가 괴리됨.', c: 'README.md'},
    {f: 'arch_4tier', id: 'dr_gap', t: 'driver', n: '엔지니어와 비개발자의 소통 장벽', d: '개발자 중심 다이어그램은 기획자·평가자·외부 사용자에게 진입 장벽이 높음.', c: 'skills/archi-board/references/audience.md'},
    {f: 'arch_4tier', id: 'g_oneword', t: 'goal', n: '자연어 한마디로 살아있는 보드 생성', d: '"아키텍처 보드 만들어줘" 한마디로 앞뒷면을 갖춘 무한 보드 생성 및 유지.', c: 'README.md'},
    {f: 'arch_4tier', id: 'pr_dual', t: 'principle', n: '원칙 1 · 앞면(청중) 우선 설계', d: '부품 나열 전에 처음 보는 사람용 앞면(25상자 · 22자 이내 · 쉬운 말)부터 만든다.', c: 'skills/archi-board/references/audience.md'},
    {f: 'arch_4tier', id: 'pr_fact', t: 'principle', n: '원칙 2 · 코드 사실주의 & 비밀 보호', d: '코드에 확인된 것만 적고, 추측 금지·비밀정보 배제·판단 값 근거(basis) 필수를 지킨다.', c: 'skills/archi-board/references/reading-code.md'},
    {f: 'arch_4tier', id: 'pr_immut', t: 'principle', n: '원칙 3 · 엔진 불변 & 하위 호환', d: '프로젝트에 엔진을 복사해 고치지 않으며, v1 스키마는 필드 추가만 허용한다.', c: 'README.md'},

    // [전략 층 - str]
    {f: 'arch_4tier', id: 'cap_dualview', t: 'capability', n: '청중 적응형 이중 뷰포인트', d: '하나의 데이터(board-data.js)로 비전공자용 큰 그림과 개발자용 상세 지도를 동시에 제공.', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'cap_zeromaint', t: 'capability', n: 'CDN 기반 무중단 보드 진화', d: '엔진 업데이트만으로 이미 배포된 모든 프로젝트 보드의 UI와 기능이 자동 개선됨.', c: 'skills/archi-board/assets/board.html'},
    {f: 'arch_4tier', id: 'cap_selfserve', t: 'capability', n: '외부 사용자 셀프 온보딩', d: '처음 방문한 외부 사용자가 쇼케이스와 가이드 투어로 즉시 스킬을 이해하고 도입하는 역량.', s: 'done', c: 'index.html'},

    // [업무 층 - bus : 1계층 유저층 & BPMN 이벤트/서비스]
    {f: 'arch_4tier', id: 'ba_viewer', t: 'bactor', n: '처음 보는 사람', d: '평가자 · 기획자 · 새 팀원. 앞면과 투어로 이해한다.', s: 'done', c: 'skills/archi-board/references/audience.md'},
    {f: 'arch_4tier', id: 'ba_builder', t: 'bactor', n: '만드는 사람', d: '개발자 · 관리자. 뒷면으로 코드를 고친다.', s: 'done', c: 'README.md'},
    {f: 'arch_4tier', id: 'be_req', t: 'bevent', n: '보드 생성 · 업데이트 · 번들 요청', d: '사용자가 에이전트에게 자연어로 보드 작업이나 단일 파일 묶기를 지시하는 BPMN 시작 사건.', s: 'done', c: 'skills/archi-board/SKILL.md'},
    {f: 'arch_4tier', id: 'bs_understand', t: 'bservice', n: '5초 프로젝트 구조 파악 서비스', d: '누가 쓰나 · 받는 도움 · 하는 일 · 바탕 기술을 위에서 아래 띠로 즉시 전달하는 서비스.', s: 'done', c: 'skills/archi-board/references/audience.md'},
    {f: 'arch_4tier', id: 'bs_audit', t: 'bservice', n: '아키텍처 · 데이터 · 위험도 감사', d: '부품별 책임, 데이터 수명 주기, 정량 위험도(열지도)를 근거와 함께 점검하는 서비스.', s: 'done', c: 'skills/archi-board/references/reading-code.md'},

    // [프로그램 층 - app : 2계층 사용자 인터페이스(UI) & 3계층 기능(Function)]
    {f: 'arch_4tier', id: 'ac_shell', t: 'aiface', n: '위쪽 띠', d: '머리글 · 앞면/뒷면 전환 · 창 바로가기.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ac_canvas', t: 'aiface', n: '보드 화면', d: '끌기 · 확대, 멀리서는 요약 · 가까이서는 상자.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ac_panel', t: 'aiface', n: '옆 칸과 따라가기', d: '오른쪽 패널, 아래 따라가기 단추, 읽는 법.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ui_showcase', t: 'aiface', n: '쇼케이스 웰컴 헤더', d: '외부 방문자에게 스킬 가치 요약, 원클릭 설치 명령어 복사, 도메인별 예시 전환 탭을 제공.', s: 'done', c: 'index.html'},
    {f: 'arch_4tier', id: 'ui_tour_cta', t: 'aiface', n: '투어 배너 · 안내', d: '첫 화면 아래 배너와 조작 안내.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ui_pres', t: 'aiface', n: '발표 모드', d: '상단 칩과 미니맵을 숨기고 키보드 화살표로 프레임 간을 프레젠테이션처럼 이동하는 뷰 모드(#presBar).', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ac_skill', t: 'acomp', n: '보드 그리는 절차서', d: '새로 만드는 일곱 걸음과 고치는 차례를 적은 글.', s: 'done', c: 'skills/archi-board/SKILL.md'},
    {f: 'arch_4tier', id: 'ac_check', t: 'acomp', n: '틀린 곳 찾는 도구', d: '내용 파일을 읽어 빠진 칸 · 끊긴 선 · 어려운 말을 찾는다.', s: 'done', c: 'skills/archi-board/scripts/check.mjs'},
    {f: 'arch_4tier', id: 'ac_bundle', t: 'acomp', n: '한 파일로 묶는 도구', d: '한 파일로 묶고(inline) 데이터를 꺼낸다(unpack).', s: 'done', c: 'skills/archi-board/scripts/inline.mjs'},
    {f: 'arch_4tier', id: 'do_bdata', t: 'dobject', n: 'board-data.js', d: '보드의 모든 것을 담는 유일한 데이터 파일.', s: 'done', c: 'examples/memo/board-data.js', see: 'd_bdata'},

    // [기술 층 - tec : 4계층 인프라(Infrastructure)]
    {f: 'arch_4tier', id: 'ac_engine', t: 'syssw', n: '그림을 그려 주는 엔진', d: '내용 파일을 읽어 보드를 그린다. 바깥 부품을 쓰지 않는다.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'node_cdn', t: 'node', n: '공개하고 점검하는 곳', d: '엔진 호스팅, 점검 CI, 플러그인 마켓.', s: 'done', c: '.github/workflows/check.yml'},
    {f: 'arch_4tier', id: 'art_single', t: 'artifact', n: 'board.single.html', d: '인터넷 없이 열리는 한 파일 사본.', s: 'done', c: 'skills/archi-board/scripts/inline.mjs', see: 'd_single'},

    // =========================================================================
    // 6. 뒷면 창: roadmap (이행 로드맵, layout: 'time')
    // =========================================================================
    {f: 'roadmap', id: 'pl_v1', t: 'plateau', n: '1단계 · 엔진 (v1.0~1.2)', d: '보드 엔진 · 지도 · 판단 차트 · 앞뒷면 · 점검기', s: 'done', col: 0},
    {f: 'roadmap', id: 'pl_ux1', t: 'plateau', n: '2단계 · 처음 온 사람 안내', d: '처음 온 사람이 바로 이해하고 써 보는 입구', s: 'done', col: 1},
    {f: 'roadmap', id: 'pl_ux2', t: 'plateau', n: '3단계 · 발표 (v1.3)', d: '투어 배너 · 조작 안내 · 발표 모드', s: 'done', col: 2},
    {f: 'roadmap', id: 'wp_core', t: 'wp', n: '엔진 v1.0 & 객체·데이터·순서도', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js'},
    {f: 'roadmap', id: 'wp_ins', t: 'wp', n: '판단 · 차트 (v1.1)', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js'},
    {f: 'roadmap', id: 'wp_aud', t: 'wp', n: '앞면 · 뒷면 전환 (v1.2)', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js'},
    {f: 'roadmap', id: 'wp_show', t: 'wp', n: '쇼케이스 웰컴 헤더 & 원클릭 설치 복사', s: 'done', col: 1, when: '11/03', who: 'UI/UX', c: 'index.html'},
    {f: 'roadmap', id: 'wp_tabs', t: 'wp', n: '예시 전환 탭 · 3단계 요약', s: 'done', col: 1, when: '11/03', who: 'UI/UX', c: 'index.html'},
    {f: 'roadmap', id: 'wp_cta', t: 'wp', n: '투어 배너 · 코치마크', s: 'done', col: 2, when: '11/03', who: '엔진 UX', c: 'engine/v1/board.js'},
    {f: 'roadmap', id: 'wp_pres', t: 'wp', n: '발표 모드', s: 'done', col: 2, when: '11/03', who: '엔진 UX', c: 'engine/v1/board.js'}
  ],

  // ───────── [상자 사이 관계 (relations)] ─────────
  relations: [
    // 설계 지도 — 기능이 요구를 채우고, 순서가 그 기능을 이룬다. 기능은 만드는 사람을 돕는다
    ['fn1', 'fr1', 'realization'], ['st1', 'fn1', 'realization'], ['dy1', 'fn1', 'realization'], ['fn1', 'vu_maker', 'serving'], ['dy2', 'vu_first', 'serving'],
    // 12/1 · v_flow — 실선 = 다음 차례, 점선 = 파일을 쓰고 읽음
    ['fl_user', 'fl_skill', 'triggering'],
    ['fl_skill', 'fl_data', 'access'],
    ['fl_check', 'fl_data', 'access'],
    ['fl_engine', 'fl_data', 'access'],
    ['fl_engine', 'fl_screen', 'triggering'],
    ['fl_screen', 'fl_user', 'serving'],
    // v_proc — 세 줄기는 아래로, 판단의 오른쪽은 "예"
    ['pm_start', 'pm_q1', 'triggering'], ['pm_q1', 'pm_y1', 'triggering'], ['pm_y1', 'pe_start', 'triggering'],
    ['pm_q1', 'pm_s1', 'triggering'], ['pm_s1', 'pm_s2', 'triggering'], ['pm_s2', 'pm_q2', 'triggering'],
    ['pm_q2', 'pm_n2', 'triggering'], ['pm_q2', 'pm_end', 'triggering'],
    ['pm_no1', 'pm_s1', 'association'], ['pm_no2', 'pm_s2', 'association'],
    ['pe_start', 'pe_q1', 'triggering'], ['pe_q1', 'pe_y1', 'triggering'], ['pe_y1', 'pe_s1', 'triggering'],
    ['pe_q1', 'pe_s1', 'triggering'], ['pe_s1', 'pe_q2', 'triggering'], ['pe_q2', 'pe_y2', 'triggering'],
    ['pe_q2', 'pe_q3', 'triggering'], ['pe_q3', 'pe_n3', 'triggering'], ['pe_q3', 'pe_end', 'triggering'],
    ['pu_start', 'pu_s1', 'triggering'], ['pu_s1', 'pu_s2', 'triggering'], ['pu_s2', 'pu_q', 'triggering'],
    ['pu_q', 'pu_n', 'triggering'], ['pu_q', 'pu_end', 'triggering'], ['pu_no', 'pu_end', 'association'],
    // v_usecase — 여는 칸이 하고 싶은 일을 돕고, 그 일이 사람을 돕는다
    ['vu_w1', 'vu_first', 'serving'], ['vu_w2', 'vu_eval', 'serving'], ['vu_w3', 'vu_new', 'serving'], ['vu_w4', 'vu_maker', 'serving'],
    ['vu_o1', 'vu_w1', 'serving'], ['vu_o2', 'vu_w2', 'serving'], ['vu_o3', 'vu_w3', 'serving'], ['vu_o4', 'vu_w4', 'serving'],
    // v_place — 어디서 어디로
    ['ps_plugin', 'ps_user', 'serving'],
    ['ps_plugin', 'ps_proj', 'access'],
    ['ps_admin', 'ps_skillsrc', 'assignment'],
    ['ps_admin', 'ps_enginesrc', 'assignment'],
    ['ps_skillsrc', 'ps_plugin', 'realization'],
    ['ps_enginesrc', 'ps_engineurl', 'realization'],
    ['ps_engineurl', 'ps_browser', 'serving'],
    ['ps_proj', 'ps_art', 'flow'],
    // v_dataflow — 데이터가 움직이는 쪽으로 점선 화살표
    ['df_src', 'df_skill', 'flow'], ['df_req', 'df_skill', 'flow'],
    ['df_skill', 'df_data', 'flow'],
    ['df_data', 'df_check', 'flow'],
    ['df_data', 'df_engine', 'flow'],
    ['df_engine', 'df_screen', 'flow'],
    ['df_screen', 'df_pref', 'flow'],
    ['df_data', 'df_single', 'flow'], ['df_single', 'df_art', 'flow'],
    ['df_xml', 'df_port', 'flow'], ['df_port', 'df_out', 'flow'],
    // 과목 요구 — 보드 칸이 요구를 이룬다(요구사항 추적)
    ['cp_a1', 'cp_r1', 'realization'], ['cp_a2', 'cp_r2', 'realization'], ['cp_a3', 'cp_r3', 'realization'],
    ['cp_a4', 'cp_r4', 'realization'], ['cp_a5', 'cp_r5', 'realization'], ['cp_a6', 'cp_r6', 'realization'],
    ['cp_a7', 'cp_r7', 'realization'], ['cp_a8', 'cp_r8', 'realization'],
    ['cr_a1', 'cr_r1', 'realization'], ['cr_a2', 'cr_r2', 'realization'], ['cr_a3', 'cr_r3', 'realization'],
    ['cr_a4', 'cr_r4', 'realization'], ['cr_a5', 'cr_r5', 'realization'], ['cr_a6', 'cr_r6', 'realization'],
    ['cr_a7', 'cr_r7', 'realization'],
    // 1. 앞면 v_arch (4계층 한 장 그림 내부 관계)
    ['va_pr1', 'va_goal', 'realization'],
    ['va_pr2', 'va_goal', 'realization'],
    ['va_cap', 'va_goal', 'realization'],
    ['va_ui_sw', 'va_u_view', 'serving'],
    ['va_ui_sw', 'va_u_build', 'serving'],
    ['va_ui_cv', 'va_u_view', 'serving'],
    ['va_ui_cv', 'va_u_build', 'serving'],
    ['va_ui_pn', 'va_u_build', 'serving'],
    ['va_ui_new', 'va_u_view', 'serving'],
    ['va_ev', 'va_proc', 'triggering'],
    ['va_u_agent', 'va_proc', 'assignment'],
    ['va_p1', 'va_ui_sw', 'realization'],
    ['va_p4', 'va_ui_cv', 'realization'],
    ['va_in_sk', 'va_p1', 'serving'],
    ['va_in_sk', 'va_p2', 'serving'],
    ['va_in_ck', 'va_p3', 'serving'],
    ['va_in_en', 'va_p4', 'serving'],
    ['va_in_cd', 'va_in_en', 'serving'],

    // 2. 앞면 v_bpmn (BPMN 실행 사슬 내부 관계)
    ['vb_u1', 'vb_start', 'assignment'],
    ['vb_start', 'vb_chain', 'triggering'],
    ['vb_u2', 'vb_chain', 'assignment'],
    ['vb_s5', 'vb_u3', 'serving'],
    ['vb_ui1', 'vb_s1', 'serving'],
    ['vb_ui2', 'vb_s4', 'serving'],
    ['vb_ui3', 'vb_s5', 'serving'],
    ['vb_in1', 'vb_s1', 'serving'],
    ['vb_in2', 'vb_s3', 'serving'],
    ['vb_in3', 'vb_s4', 'serving'],

    // 3. 앞면 v_method (모범사례와 방법론 내부 관계)
    ['vm_d1', 'vm_g1', 'association'],
    ['vm_d2', 'vm_g1', 'association'],
    ['vm_d3', 'vm_g1', 'association'],
    ['vm_m1', 'vm_g1', 'realization'],
    ['vm_m2', 'vm_g1', 'realization'],
    ['vm_m3', 'vm_g1', 'realization'],
    ['vm_m4', 'vm_g1', 'realization'],
    ['vm_m1', 'vm_u1', 'realization'],
    ['vm_m2', 'vm_u2', 'realization'],
    ['vm_u1', 'vm_q', 'serving'],
    ['vm_u2', 'vm_q', 'serving'],
    ['vm_u3', 'vm_q', 'serving'],
    ['vm_u4', 'vm_q', 'serving'],

    // 4. 뒷면 bpmn_loop (메인 순환 고리 관계)
    ['bp_front', 'bp_read', 'triggering'],
    ['bp_read', 'bp_write', 'triggering'],
    ['bp_write', 'bp_check', 'triggering'],
    ['bp_check', 'bp_serve', 'triggering'],
    ['bp_serve', 'bp_sync', 'triggering'],
    ['bp_sync', 'bp_front', 'triggering'],
    ['ba_agent', 'bp_front', 'assignment'],
    ['ba_agent', 'bp_read', 'assignment'],
    ['ba_agent', 'bp_write', 'assignment'],
    ['ba_agent', 'bp_check', 'assignment'],

    // 5. 뒷면 arch_4tier (4계층 ArchiMate 상세 관계)
    ['dr_drift', 'g_oneword', 'association'],
    ['dr_gap', 'g_oneword', 'association'],
    ['pr_dual', 'g_oneword', 'realization'],
    ['pr_fact', 'g_oneword', 'realization'],
    ['pr_immut', 'g_oneword', 'realization'],
    ['cap_dualview', 'pr_dual', 'realization'],
    ['cap_zeromaint', 'pr_immut', 'realization'],
    ['cap_selfserve', 'dr_gap', 'influence'],
    ['bs_understand', 'ba_viewer', 'serving'],
    ['bs_audit', 'ba_builder', 'serving'],
    ['be_req', 'ac_skill', 'triggering'],
    ['ac_shell', 'bs_understand', 'realization'],
    ['ac_canvas', 'bs_understand', 'realization'],
    ['ac_panel', 'bs_audit', 'realization'],
    ['ui_showcase', 'cap_selfserve', 'realization'],
    ['ui_tour_cta', 'bs_understand', 'serving'],
    ['ui_pres', 'bs_understand', 'serving'],
    ['ac_skill', 'do_bdata', 'access'],
    ['ac_check', 'do_bdata', 'access'],
    ['ac_bundle', 'do_bdata', 'access'],
    ['ac_bundle', 'art_single', 'realization'],
    ['ac_engine', 'ac_shell', 'serving'],
    ['ac_engine', 'ac_canvas', 'serving'],
    ['ac_engine', 'ac_panel', 'serving'],
    ['ac_engine', 'do_bdata', 'access'],
    ['node_cdn', 'ac_engine', 'serving'],
    ['node_cdn', 'ac_check', 'serving'],

    // 6. 뒷면 roadmap (이행 로드맵 관계)
    ['wp_core', 'ac_engine', 'realization'],
    ['wp_ins', 'ac_panel', 'realization'],
    ['wp_aud', 'ac_shell', 'realization'],
    ['wp_show', 'ui_showcase', 'realization'],
    ['wp_tabs', 'ui_showcase', 'realization'],
    ['wp_cta', 'ui_tour_cta', 'realization'],
    ['wp_pres', 'ui_pres', 'realization']
  ],

  // ───────── [창 사이의 굵은 흐름 (flows)] ─────────
  flows: [
    // 앞면 창끼리의 흐름
    ['v_arch', 'v_bpmn', '만드는 차례를 자세히'],
    ['v_bpmn', 'v_method', '왜 이렇게 하나'],
    // 뒷면 창끼리의 흐름
    ['bpmn_loop', 'arch_4tier', '6단계 고리가 4계층 부품을 움직인다'],
    ['arch_4tier', 'practices', '8대 방법론과 UI/UX 원칙을 따른다'],
    ['practices', 'roadmap', '제안된 UX 모범사례를 로드맵으로 이행한다'],
    ['objects', 'data', '4계층 부품이 데이터를 쓰고 읽는다'],
    // 12/1 · 동적 → 정적 → 데이터 흐름 → 과목 요구
    ['v_flow', 'v_proc', '차례를 판단 · 금지까지 펼친다'],
    ['v_proc', 'v_usecase', '누가 그 차례를 밟나'],
    ['v_place', 'v_dataflow', '자리 사이로 데이터가 움직인다'],
    ['v_course_plan', 'v_course_req', '계획서 다음은 분석서']
  ],

  // ───────── [흐름 따라가기 (tour)] ─────────
  tour: [
    // 앞면 전용 투어 (처음 보는 사람 모드에서는 앞면 창만 비추는 걸음이 돈다)
    {
      t: '1. 4계층으로 본 archi-board 한 장 그림',
      f: ['v_arch'],
      ids: ['va_u_view', 'va_u_build', 'va_ui_sw', 'va_ui_new', 'va_proc', 'va_in_en'],
      p: '맨 위 처음 보는 사람 · 만드는 사람이 양면 전환 띠와 쇼케이스에서 만나고, 가운데 BPMN 프로세스와 아래 인프라 엔진이 받쳐 줍니다.'
    },
    {
      t: '2. 말 한마디에서 보드 완성까지 BPMN 사슬',
      f: ['v_bpmn'],
      ids: ['vb_start', 'vb_s1', 'vb_s2', 'vb_s3', 'vb_s4', 'vb_s5'],
      p: '요청 한마디(시작 사건)에서 출발해 ① 앞면 설계 → ② 코드 역공학 → ③ 데이터 작성·정적 점검 → ④ 웹/단일 파일 배포 → ⑤ 5초 인지 시험 및 증분 갱신까지 빈틈없이 이어집니다.'
    },
    {
      t: '3. 왜 누구나 읽기 쉬운가 — 방법론과 UI/UX 모범사례',
      f: ['v_method'],
      ids: ['vm_m1', 'vm_m2', 'vm_u1', 'vm_u3', 'vm_u4', 'vm_q1', 'vm_q3'],
      p: 'ArchiMate 다계층 모델과 BPMN 사슬에 더해, 25상자·22자 제한과 5초 시험으로 인지 부하를 낮추고, 외부 사용자를 위한 쇼케이스·발표 모드([제안])로 진입 장벽을 없앱니다.'
    },
    {
      t: '4. 판단은 이렇게 만든다 — 열지도 · 막대 · 흐름도',
      f: ['v_insight'],
      ids: [],
      p: '기준을 먼저 쓰고, 값을 매기고, 칸마다 근거를 단 뒤 차트로 그립니다. 아래 줄이 이 값을 만든 순서입니다.'
    },
    {
      t: '동적 1. 말 한마디가 보드가 되는 길',
      f: ['v_flow'],
      ids: ['fl_user', 'fl_skill', 'fl_data', 'fl_check', 'fl_engine', 'fl_screen'],
      p: '상자 아래 번호 1 ~ 6을 따라 읽습니다. 쓰는 곳은 내용 파일 하나이고, 엔진은 공용 주소에서 받아 그립니다.'
    },
    {
      t: '동적 2. 만들기 · 고치기 · 꺼내기 순서도',
      f: ['v_proc'],
      ids: ['pm_q1', 'pe_q1', 'pe_q2', 'pm_q2', 'pm_no1', 'pm_no2', 'pu_no'],
      p: '"?"로 끝나는 상자가 판단이고, 오른쪽 칸이 "예"일 때 가는 곳입니다. "금지" 상자는 하지 않는 일입니다.'
    },
    {
      t: '동적 3. 누가 와서 무엇을 하나',
      f: ['v_usecase'],
      ids: ['vu_first', 'vu_eval', 'vu_new', 'vu_maker'],
      p: '사람 넷마다 아래로 읽으면 그 사람이 여는 칸이 나옵니다. 창 아래 순서도 둘이 차례를 칸마다 보여 줍니다.'
    },
    {
      t: '정적. 무엇이 어디에 있나',
      f: ['v_place'],
      ids: ['ps_mac', 'ps_repo', 'ps_pages', 'ps_claude', 'ps_legend'],
      p: '묶음 상자 하나가 한 자리입니다. 파랑은 쓰는 사람이 보는 것, 초록은 관리자 전용, 점선은 아직 짓지 않은 것입니다.'
    },
    {
      t: '데이터 흐름. 내용 파일 하나가 어디로 가나',
      f: ['v_dataflow'],
      ids: ['df_src', 'df_data', 'df_engine', 'df_single', 'df_pref'],
      p: '코드는 읽기만 합니다. 쓰는 파일은 내용 파일 하나이고, 거기서 화면 · 한 파일 · 다른 도구로 갑니다.'
    },
    {
      t: '과목 요구. 계획서 · 분석서 항목에 답하는 칸',
      f: ['v_course_plan', 'v_course_req'],
      ids: ['cp_r3', 'cp_r4', 'cp_r9', 'cr_r1', 'cr_r3', 'cr_r7'],
      p: '왼쪽 요구 상자를 오른쪽 보드 칸이 채웁니다. "일부"와 "아직"이 아직 다 답하지 못한 곳입니다.'
    },
    // 뒷면 포함 전체 투어 (만드는 사람 모드에서 이어서 돈다)
    {
      t: '5. 메인 BPMN 순환 고리 (코드 ↔ 보드 동기화)',
      f: ['bpmn_loop'],
      ids: ['ba_agent', 'bp_front', 'bp_read', 'bp_write', 'bp_check', 'bp_serve', 'bp_sync'],
      p: '만드는 사람 쪽에서는 에이전트가 이 6단계 고리를 돌며 코드가 바뀔 때마다 바뀐 칸만 증분 갱신합니다.'
    },
    {
      t: '6. 4계층 ArchiMate 상세 구조와 스윔레인 순서도',
      f: ['arch_4tier'],
      ids: ['ac_shell', 'ac_canvas', 'ac_panel', 'ui_showcase', 'ac_skill', 'ac_check', 'ac_engine'],
      p: '유저층 · UI · 기능 · 인프라의 모든 컴포넌트와 실제 코드 파일 위치, 그리고 창 아래 4가지 BPMN 스윔레인 순서도를 한눈에 대조합니다.'
    },
    {
      t: '7. 8대 아키텍처 방법론 & UI/UX 모범사례 카드',
      f: ['practices'],
      ids: [],
      p: '이중 청중 분리, 5초 시험, BPMN 융합, 코드 사실주의, 정량 루브릭, CDN 분리 등 6대 기존 방법론과 2대 신규 UI/UX 확장 제안을 카드로 정리했습니다.'
    },
    {
      t: '8. 4계층 객체 지도와 데이터 지도',
      f: ['objects', 'data'],
      ids: [],
      p: '객체 지도에서는 4계층 11개 부품의 내부 동작과 실패 처리를, 데이터 지도에서는 board-data.js를 비롯한 6개 핵심 데이터의 흐름을 탐색할 수 있습니다.'
    }
  ],

  // ───────── [순서도 세로 줄 (lanes) & BPMN 유즈케이스 (usecases)] ─────────
  lanes: {
    viewer: ['처음 보는 사람', 'ba_viewer'],
    builder: ['만드는 사람', 'ba_builder'],
    agent: ['그리는 AI', 'ba_agent'],
    showcase: ['위쪽 띠', 'ac_shell'],
    canvas: ['보드 화면', 'ac_canvas'],
    skill: ['보드 그리는 절차서', 'ac_skill'],
    checker: ['틀린 곳 찾는 도구', 'ac_check'],
    bundler: ['한 파일로 묶는 도구', 'ac_bundle'],
    engine: ['그림을 그려 주는 엔진', 'ac_engine'],
    cdn: ['공개하고 점검하는 곳', 'node_cdn'],
    u_first: ['처음 보는 사람', 'vu_first'],
    u_eval: ['평가자', 'vu_eval']
  },

  usecases: [
    {
      id: 'uc_first',
      f: 'v_usecase',
      s: '처음 열기',
      t: '처음 보는 사람이 보드를 열고 무엇인지 안다',
      d: '링크를 열면 앞면 한 장 그림이 뜨고, 따라가기로 앞면 창을 차례로 본다.',
      lanes: ['u_first', 'showcase', 'engine', 'canvas'],
      steps: [
        ['u_first', 'showcase', '공유받은 보드 링크를 연다', 'index.html'],
        ['showcase', 'engine', '공용 엔진을 불러온다', 'engine/v1/board.js'],
        ['engine', 'canvas', '처음 보는 사람 쪽으로 첫 창을 연다', 'start: v_arch'],
        ['canvas', 'u_first', '한 장 그림이 첫 화면에 뜬다', '', {r: true}],
        ['u_first', 'showcase', '흐름 따라가기를 누른다', '따라가기 단추'],
        ['showcase', 'canvas', '앞면 창을 차례로 비춘다', 'tour'],
        ['canvas', 'u_first', '창마다 한두 문장 설명이 붙는다', '', {r: true}]
      ],
      story: {
        who: 'vu_first', want: '이게 무엇이고 누구를 돕는지 안다', why: '코드를 모르고, 처음 열어 봤으니까',
        summary: '링크를 열면 앞면 첫 창이 먼저 보이고, 따라가기가 나머지 창을 차례로 비춘다.',
        scenes: [
          {steps: [0], title: '공유받은 링크를 연다', sees: '보드가 열리기 시작한다', basis: ['index.html']},
          {steps: [1], title: '공용 엔진을 불러온다'},
          {steps: [2, 3], title: '앞면 첫 창이 열린다', sees: '쉬운 말로 그린 한 장 그림', basis: ["docs/board/board-data.js — start: 'v_arch'", 'engine/v1/board.js — startFrame']},
          {steps: [4], title: '흐름 따라가기를 누른다', sees: '화면 아래에 설명 띠가 뜬다', basis: ['engine/v1/board.js — showStep']},
          {steps: [5, 6], title: '창을 차례로 비춘다', sees: '켜진 상자와 설명 한두 문장', basis: ['engine/v1/board.js — showStep · focusOn']}
        ],
        branches: [{at: 2, when: '지난번에 만드는 사람 쪽을 봤으면', then: '그쪽으로 열린다', end: '위 띠에서 다시 바꿀 수 있다'}]
      }
    },
    {
      id: 'uc_eval',
      f: 'v_usecase',
      s: '요구 맞춰 보기',
      t: '평가자가 과목 요구와 보드 칸을 맞춰 본다',
      d: '위 띠의 과목 요구 단추로 대응표에 가서, 요구마다 채운 칸과 다시 볼 곳을 본다.',
      lanes: ['u_eval', 'showcase', 'canvas'],
      steps: [
        ['u_eval', 'showcase', '위 띠의 "과목 요구" 단추를 누른다', 'button'],
        ['showcase', 'canvas', '계획서 대응표 창으로 간다', 'v_course_plan'],
        ['u_eval', 'canvas', '요구 상자를 누른다', '요구 상자'],
        ['canvas', 'u_eval', '채운 칸과 일부 · 아직 표를 보여 준다', '옆 칸', {r: true}],
        ['u_eval', 'canvas', '"이 요구가 바뀌면"을 누른다', '영향 보기'],
        ['canvas', 'u_eval', '다시 볼 칸만 밝게 남긴다', '', {r: true}],
        ['canvas', 'u_eval', '답하는 칸이 없으면 "아직"으로 남는다', '', {r: true, alt: '칸이 없으면'}]
      ],
      story: {
        who: 'vu_eval', want: '요구마다 어디에 답했는지 찾는다', why: '빠진 항목이 없는지 봐야 하니까',
        summary: '대응표에서 요구를 누르면 채운 칸이 나오고, 바뀌면 다시 볼 칸까지 한 번에 켜진다.',
        scenes: [
          {steps: [0, 1], title: '과목 요구 단추를 누른다', sees: '요구와 답하는 칸이 나란한 창', basis: ['docs/board/board-data.js — v_course_plan']},
          {steps: [2, 3], title: '요구 상자를 누른다', sees: '옆 칸에 인수 기준과 채우는 상자', basis: ['engine/v1/board.js — reqSec']},
          {steps: [4, 5], title: '"이 요구가 바뀌면"을 누른다', sees: '다시 볼 칸만 밝게 남는다', basis: ['engine/v1/board.js — openImpact']},
          {steps: [6], title: '답이 없는 요구를 본다', sees: '"아직" 표가 붙은 칸', basis: ['docs/board/board-data.js — 답하는 칸 없음']}
        ]
      }
    },
    {
      id: 'uc_create',
      f: 'arch_4tier',
      s: '새로 만들기',
      t: '1. 코드에서 아키텍처 보드를 새로 만든다',
      d: '말 한마디에서 점검을 통과한 보드가 열리기까지.',
      lanes: ['builder', 'agent', 'skill', 'checker', 'engine'],
      steps: [
        ['builder', 'agent', '보드 만들어 줘', '"이 프로젝트 아키텍처 보드 만들어줘"'],
        ['agent', 'skill', '절차서를 읽는다', 'SKILL.md · references/*.md'],
        ['agent', 'agent', '보드 내용을 쓴다', 'docs/board/board-data.js · 앞면부터'],
        ['agent', 'checker', '점검을 맡긴다', 'node scripts/check.mjs', {loop: '잘못이 0개가 될 때까지'}],
        ['checker', 'agent', '잘못을 알려 준다', 'exit 1', {r: true, alt: '잘못이 있으면', loop: '잘못이 0개가 될 때까지'}],
        ['agent', 'agent', '고친다', 'board-data.js', {alt: '잘못이 있으면', loop: '잘못이 0개가 될 때까지'}],
        ['checker', 'agent', '잘못이 0개라고 알린다', 'exit 0', {r: true, loop: '잘못이 0개가 될 때까지'}],
        ['agent', 'engine', '그려 달라고 한다', 'docs/board/index.html'],
        ['engine', 'builder', '앞면 한 장 그림', 'window.BOARD → DOM/SVG', {r: true}]
      ],
      story: {
        who: 'ba_builder', goal: 'g_oneword', why: '보드를 손으로 그리지 않으려고',
        summary: '만드는 사람이 한마디 하면, 에이전트가 절차서를 읽고 보드 내용을 쓴 뒤 점검을 통과시켜 브라우저에 띄운다.',
        scenes: [
          {steps: [0], title: '한마디로 요청한다', sees: '대화창에 요청 한 줄', basis: ['README.md — "이 프로젝트 아키텍처 보드 만들어줘"']},
          {steps: [1, 2], title: '절차서를 읽고 보드 내용을 쓴다', sees: 'board-data.js가 채워진다', basis: ['docs/board/board-data.js']},
          {steps: [3, 4, 5, 6], title: '점검하고, 잘못이 0개가 될 때까지 고친다', sees: '잘못 · 경고 줄이 나온다', basis: ['skills/archi-board/scripts/check.mjs']},
          {steps: [7, 8], title: '브라우저에 띄운다', sees: '앞면 한 장 그림부터 열린다', basis: ['docs/board/index.html']}
        ],
        branches: [{at: 2, when: '잘못이 나오면', then: '고친 뒤 다시 점검한다', end: '0개가 될 때까지 되풀이'}]
      }
    },
    {
      id: 'uc_explore',
      f: 'arch_4tier',
      s: '온보딩 · 탐색 UX',
      t: '2. 외부 사용자가 보드를 처음 열고 앞뒷면을 탐색한다',
      d: '쇼케이스 온보딩, 따라가기 투어, 앞뒷면 전환, 상세 패널 및 차트 탐색 시퀀스.',
      lanes: ['viewer', 'showcase', 'canvas', 'engine', 'cdn'],
      steps: [
        ['viewer', 'showcase', '공유받은 보드 링크나 데모 페이지를 연다', 'GET index.html'],
        ['showcase', 'cdn', '공용 렌더링 엔진과 스타일을 불러온다', 'engine/v1/board.js · css'],
        ['cdn', 'engine', '최신 v1.2 엔진 스크립트 응답', '200 OK', {r: true}],
        ['engine', 'showcase', '처음 보는 사람 모드(view)를 기본으로 활성화한다', "AUDM = 'view'", {r: true}],
        ['viewer', 'showcase', '흐름 따라가기(또는 플로팅 투어 배너)를 누른다', '#bTour click'],
        ['showcase', 'canvas', '앞면 창과 핵심 상자를 차례대로 줌인·점등한다', 'openTour() → focus'],
        ['viewer', 'showcase', '만드는 사람 모드로 전환하거나 상자의 자세히 보기를 누른다', 'data-audm="build" / see'],
        ['showcase', 'canvas', '객체 지도 · 데이터 지도 · 판단 차트 패널을 펼친다', 'openObj() · openInsight()', {r: true}]
      ],
      story: {
        who: 'ba_viewer', want: '열자마자 이해하고, 더 보고 싶으면 파고든다', why: '직군이 달라도 같은 보드를 읽으려고',
        scenes: [
          {steps: [0], title: '공유받은 링크를 연다', sees: '보드가 불러와진다', basis: ['index.html']},
          {steps: [1, 2], title: '공용 엔진을 불러온다'},
          {steps: [3], title: '처음 보는 사람 모드로 열린다', sees: '쉬운 말로 그린 한 장 그림', basis: ["engine/v1/board.js — AUDM = 'view'"]},
          {steps: [4, 5], title: '따라가기를 누르면 핵심 상자를 차례로 비춘다', sees: '창과 상자가 차례로 켜진다', basis: ['engine/v1/board.js — 흐름 따라가기']},
          {steps: [6, 7], title: '만드는 사람 모드로 파고든다', sees: '객체 지도 · 데이터 지도 · 판단 차트 패널이 열린다', basis: ['engine/v1/board.js — setMode · openObj · openInsight']}
        ]
      }
    },
    {
      id: 'uc_bundle',
      f: 'arch_4tier',
      s: '단일 파일 묶기·풀기',
      t: '3. 오프라인 · 아티팩트용 단일 HTML로 묶거나 다시 꺼낸다',
      d: '인터넷 없는 환경이나 claude.ai 아티팩트 공유를 위한 패킹/언패킹 왕복 흐름.',
      lanes: ['builder', 'agent', 'bundler', 'checker'],
      steps: [
        ['builder', 'agent', '"인터넷 없이 열게 한 파일로 묶어줘" 요청', 'Prompt Trigger'],
        ['agent', 'bundler', '엔진 CSS/JS와 board-data.js를 인라인 병합한다', 'node scripts/inline.mjs'],
        ['bundler', 'agent', '단일 파일(board.single.html) 생성 완료', 'board.single.html', {r: true}],
        ['builder', 'agent', '묶인 HTML만 있을 때 데이터 수정 요청', 'unpack 시나리오', {alt: '묶인 파일만 있을 때'}],
        ['agent', 'bundler', '단일 HTML에서 window.BOARD와 머리 주석을 추출한다', 'node scripts/unpack.mjs'],
        ['bundler', 'checker', '추출된 board-data.js를 수정 후 다시 정적 점검한다', 'node scripts/check.mjs'],
        ['checker', 'agent', '검증 통과 후 새 엔진으로 다시 묶어 제공한다', 'inline.mjs 재실행', {r: true}]
      ],
      story: {
        who: 'ba_builder', want: '인터넷 없이도 열리는 한 파일이 필요하다', why: '인터넷 없는 곳에서도 열어야 해서',
        scenes: [
          {steps: [0], title: '한 파일로 묶어 달라고 한다'},
          {steps: [1, 2], title: '엔진과 데이터를 한 파일에 넣는다', sees: 'board.single.html 한 개가 생긴다', basis: ['skills/archi-board/scripts/inline.mjs']},
          {steps: [3, 4], title: '묶인 파일만 있으면 데이터를 꺼낸다', basis: ['skills/archi-board/scripts/unpack.mjs']},
          {steps: [5, 6], title: '고치고 점검한 뒤 다시 묶는다'}
        ]
      }
    },
    {
      id: 'uc_evolve',
      f: 'arch_4tier',
      s: '엔진 무중단 배포',
      t: '4. 엔진을 개선하면 모든 보드가 다시 만들지 않아도 좋아진다',
      d: '관리자가 엔진을 수정하고 CI 왕복 검증을 거쳐 CDN으로 무중단 배포하는 인프라 흐름.',
      lanes: ['builder', 'checker', 'bundler', 'cdn', 'engine'],
      steps: [
        ['builder', 'engine', 'v1 하위 호환성을 지키며 엔진 UI/UX 기능을 개선한다', 'engine/v1/board.js · css'],
        ['builder', 'cdn', '저장소에 푸시하여 GitHub Actions 워크플로우를 실행한다', '.github/workflows/check.yml'],
        ['cdn', 'checker', '엔진 문법 검사(node --check)와 예시 데이터 점검을 수행한다', 'check.mjs examples/memo'],
        ['cdn', 'bundler', 'inline → unpack → inline 왕복 결과가 완전히 같은지 비교한다', 'cmp memo.single.html rt.single.html'],
        ['bundler', 'cdn', 'CI 전 단계 통과 시 GitHub Pages로 엔진을 배포한다', 'gamercross.github.io/archi-board', {r: true}],
        ['cdn', 'engine', '기존에 만들어진 모든 보드가 새 엔진을 받아 즉시 개선된다', '자동 업그레이드 완료', {r: true}]
      ],
      story: {
        who: 'ba_builder', want: '엔진을 고치면 만든 보드도 저절로 좋아진다', why: '보드를 쓰는 모든 사람에게 한 번에 좋아져야 해서',
        scenes: [
          {steps: [0], title: '엔진을 하위 호환으로 고친다'},
          {steps: [1, 2], title: '푸시하면 CI가 문법과 예시를 점검한다', basis: ['.github/workflows/check.yml']},
          {steps: [3], title: '묶기 · 풀기 · 묶기 왕복이 같은지 본다'},
          {steps: [4, 5], title: '통과하면 배포되고, 보드가 새 엔진을 받는다', sees: '이미 만든 보드가 새 엔진으로 열린다', basis: ['.github/workflows/check.yml · GitHub Pages']}
        ],
        branches: [{at: 2, when: '통과하지 못하면', then: '배포하지 않는다', end: '고친 뒤 다시 푸시'}]
      }
    }
  ],

  // ───────── [객체 지도 (objectMap) — 4계층 패키지 분류] ─────────
  objectMap: {
    repo: 'https://github.com/gamercross/archi-board/blob/main/',
    packages: [
      {id: 'p_user', row: 0, l: 'bus', n: '쓰는 사람', d: '보는 사람, 만드는 사람, 대신 그려 주는 AI.', ids: ['ba_viewer', 'ba_builder', 'ba_agent']},
      {id: 'p_ui', row: 1, l: 'app', n: '보는 화면', d: '위쪽 띠로 고르고, 보드에서 누르고, 옆 칸에서 읽는다.', ids: ['ac_shell', 'ac_canvas', 'ac_panel']},
      {id: 'p_func', row: 2, l: 'app', n: '만드는 도구', d: '보드를 적고, 틀린 곳을 찾고, 한 파일로 묶는다.', ids: ['ac_skill', 'ac_check', 'ac_bundle']},
      {id: 'p_infra', row: 3, l: 'tec', n: '받쳐 주는 것', d: '그림을 그려 주는 엔진과, 그것을 공개하는 곳.', ids: ['ac_engine', 'node_cdn']}
    ],
    // 객체 안: parts(부품) · links(부품 사이에 오가는 것) · ports(밖과 이어진 자리). table: 'actor'는 안쪽 대신 하는 일 · 쓰는 기능 · 만나는 화면을 보인다
    objects: {
      ba_viewer: {
        name: '처음 보는 사람', kind: '사람', table: 'actor',
        one: '보드를 열고 5초 안에 무엇인지 알아본다',
        what: '서비스를 쓰는 사람, 평가하는 사람, 기획자, 새로 온 팀원처럼 코드를 읽지 않는 사람입니다.',
        why: '이 사람이 첫 화면에서 길을 잃지 않게 하려고 앞면을 따로 둔다.',
        how: ['보드를 열면 앞면 첫 그림이 먼저 보인다', '흐름 따라가기를 누르면 창을 차례로 본다', '무엇이고 누구를 돕는지 자기 말로 말해 본다'],
        api: ['앞면 그림 보기', '차례로 따라가기', '5초 시험에 답하기'],
        fails: ['한 장에 상자가 30개를 넘거나 코드 말이 섞이면 길을 잃는다 — 틀린 곳 찾는 도구가 미리 알려 준다'],
        rules: ['5초 시험을 통과했는지는 AI가 아니라 사람이 정한다'],
        files: ['skills/archi-board/references/audience.md']
      },
      ba_builder: {
        name: '만드는 사람', kind: '사람', table: 'actor',
        one: '말 한마디로 보드를 받고, 코드가 바뀌면 그 칸만 고친다',
        what: '프로젝트를 개발하는 사람입니다. 이 도구의 엔진을 돌보는 사람도 여기에 듭니다.',
        why: '어디를 고치면 무엇이 흔들리는지 보려고 뒷면을 쓴다.',
        how: ['보드를 만들어 달라고 말한다', '뒷면에서 객체 지도 · 데이터 지도 · 순서도를 본다', '엔진을 돌보는 사람은 이미 만든 보드가 깨지지 않게 엔진을 고친다'],
        api: ['보드 만들어 달라고 말하기', '뒷면에서 자세히 보기', '엔진 고치기'],
        rules: ['프로젝트 안에 엔진 파일을 베껴 고치지 않는다', '이미 있는 칸의 뜻을 바꾸거나 지우지 않는다'],
        files: ['README.md']
      },
      ba_agent: {
        name: '그리는 AI', kind: '사람을 돕는 AI', table: 'actor',
        one: '절차서를 따라 코드를 읽고 보드 내용을 적는다',
        what: '부탁을 받아 보드를 새로 만들거나 바뀐 칸만 고치는 Claude입니다.',
        why: '사람이 그림을 손으로 그리지 않아도 되게 하려고 둔다.',
        how: ['보드를 둘 자리를 정하고 틀을 베낀다', '처음 보는 사람이 볼 그림부터 쉬운 말로 그린다', '코드를 읽고 뒷면의 내용을 적는다', '틀린 곳이 0개가 될 때까지 고친 뒤 보여 준다'],
        api: ['"보드 만들어 줘"', '"보드 업데이트해 줘"', '"보드 다시 묶어 줘"'],
        fails: ['코드에서 확인하지 못한 것은 짐작해 채우지 않고 비워 둔다'],
        rules: ['키 · 비밀번호 · 서버 주소 · 사람 이름은 보드에 적지 않는다'],
        files: ['skills/archi-board/SKILL.md', 'skills/archi-board/references/reading-code.md']
      },
      ac_shell: {
        name: '위쪽 띠', kind: '화면',
        one: '누가 볼지 고르고, 가고 싶은 창으로 바로 간다',
        what: '보드 맨 위의 두 줄입니다. 윗줄은 단추, 아랫줄은 창 이름입니다.',
        why: '처음 보는 사람과 만드는 사람이 같은 보드에서 저마다 필요한 것만 보게 하려고 나눴다.',
        how: ['앞면 창이 있으면 보는 사람을 고르는 단추를 보인다', '고른 쪽에 맞는 창과 단추만 남긴다', '고른 쪽을 이 브라우저에 적어 두고 다음에 열 때 그대로 보인다'],
        holds: ['고른 쪽: 처음 보는 사람 또는 만드는 사람', '창 이름 줄: 지금 쪽에 보이는 창들'],
        api: ['쪽 바꾸기(고른 쪽): 그 쪽의 창과 단추', '창으로 가기(창 이름): 그 창이 크게 보인다'],
        change: ['단추를 더하면 누구에게 보일지도 함께 정한다'],
        parts: [
          {id: 'mode', n: '보는 사람 고르기', d: '처음 보는 사람 쪽과 만드는 사람 쪽을 바꾼다', has: ['고른 쪽: 처음 보는 사람 또는 만드는 사람'], does: ['쪽 바꾸기(고른 쪽): 그 쪽에 보일 창과 단추'], fn: 'setMode()', file: 'engine/v1/board.js'},
          {id: 'acts', n: '기능 단추', d: '지도 · 따라가기 · 발표 · 읽는 법을 연다', does: ['기능 열기(누른 단추): 그 지도나 칸'], fn: 'SHELL', file: 'engine/v1/board.js'},
          {id: 'chips', n: '창 이름 줄', d: '이름을 누르면 그 창으로 간다', has: ['진행 막대: 있음 · 일부 · 없음이 차지하는 몫'], does: ['창 열기(창 이름): 그 창이 크게 보인다'], fn: 'openFrame()', file: 'engine/v1/board.js'},
          {id: 'site', n: '공개 쪽 윗줄', d: '공개된 주소에만 있다. 보드 · 스튜디오 · 가이드를 바꾼다', does: ['화면 바꾸기(보드 · 스튜디오 · 가이드): 고른 화면', '설치 명령 복사(누른 단추): 붙여 넣을 두 줄'], fn: 'setView()', file: 'showcase/index.src.html'}
        ],
        ports: [{id: 'in', n: '보드 내용', to: 'd_bdata'}, {id: 'pref', n: '보던 쪽 기억', to: 'd_aud_pref'}, {id: 'board', n: '보드 화면', to: 'ac_canvas'}, {id: 'side', n: '옆 칸', to: 'ac_panel'}],
        links: [['@in', 'chips', '창 이름'], ['@in', 'site', '보드 여럿'], ['mode', 'chips', '보일 창'], ['mode', 'acts', '보일 단추'], ['mode', '@pref', '고른 쪽'], ['@pref', 'mode', '지난번에 고른 쪽'], ['chips', '@board', '열 창'], ['acts', '@side', '열 칸']],
        files: ['engine/v1/board.js', 'engine/v1/board.css', 'showcase/index.src.html']
      },
      ac_canvas: {
        name: '보드 화면', kind: '화면',
        one: '끝없이 넓은 판 위에 창과 상자를 펼쳐 놓는다',
        what: '끌어서 옮기고, 키우거나 줄여서 보는 한 장의 큰 종이입니다.',
        why: '그림이 여럿이어도 쪽을 넘기지 않고 한 장의 지도처럼 보게 하려고 만들었다.',
        how: ['멀리서는 창 제목만 크게 보인다', '가까이 가면 창 안의 상자 · 선 · 순서도가 보인다', '상자를 누르면 이어진 것만 밝게 남는다', '움직임을 줄이는 설정이면 바로 그 자리로 간다'],
        holds: ['보는 자리: 가로 · 세로 · 배율', '누른 상자: 이어진 것과 함께 밝게 남는 상자'],
        api: ['옮기기(끈 거리): 새로 보는 자리', '키우고 줄이기(누른 곳, 배수): 새 배율', '전체 보기(): 창이 모두 보이는 자리'],
        parts: [
          {id: 'frames', n: '창', d: '제목이 있는 판 하나. 질문 하나에 답한다', does: ['열기(누른 제목): 그 창의 설명'], fn: '#frames', file: 'engine/v1/board.js'},
          {id: 'boxes', n: '상자와 카드', d: '창 안에 놓인 것 하나하나', has: ['이름: 22자 안쪽', '층 색: 무엇에 드는지'], does: ['누르기(상자): 이어진 것과 자세한 글'], fn: '#els', file: 'engine/v1/board.js'},
          {id: 'lines', n: '선', d: '상자와 상자, 창과 창을 잇는다', fn: '#edges · #flows', file: 'engine/v1/board.js'},
          {id: 'cover', n: '멀리서 보는 제목', d: '작아져서 글이 안 보이면 창 제목을 크게 덮는다', has: ['바뀌는 때: 배율이 45%보다 작아질 때'], fn: 'apply()', file: 'engine/v1/board.js'},
          {id: 'hand', n: '끌고 키우는 손', d: '마우스와 손가락을 보는 자리로 바꾼다', has: ['보는 자리: 가로 · 세로 · 배율'], does: ['옮기기(끈 거리): 새로 보는 자리', '키우고 줄이기(누른 곳, 배수): 새 배율'], fn: 'zoomAt()', file: 'engine/v1/board.js'},
          {id: 'mini', n: '작은 지도', d: '왼쪽 아래에서 지금 어디를 보는지 알려 준다', does: ['그 자리로 가기(누른 곳): 새로 보는 자리'], fn: 'miniFit()', file: 'engine/v1/board.js'}
        ],
        ports: [{id: 'in', n: '그린 것', to: 'ac_engine'}, {id: 'pick', n: '누른 것', to: 'ac_panel'}],
        links: [['@in', 'frames', '창 자리'], ['@in', 'boxes', '상자 자리'], ['@in', 'lines', '선 모양'], ['hand', 'cover', '배율'], ['hand', 'mini', '보는 자리'], ['mini', 'hand', '누른 곳'], ['frames', '@pick', '누른 창'], ['boxes', '@pick', '누른 상자']],
        files: ['engine/v1/board.js', 'engine/v1/board.css']
      },
      ac_panel: {
        name: '옆 칸과 따라가기', kind: '화면',
        one: '누른 것의 자세한 글을 보여 주고, 차례대로 짚어 준다',
        what: '오른쪽에서 열리는 칸과, 아래에 뜨는 따라가기 · 발표 띠입니다.',
        why: '상자에는 짧은 이름만 두고, 긴 설명은 눌렀을 때만 보이게 하려고 나눴다.',
        how: ['상자를 누르면 글 → 그림 → 표 → 원본 차례로 나온다', '순서도를 누르면 누가 무엇을 하는지 장면마다 짚어 준다', '따라가기를 누르면 창과 상자를 차례로 비춘다'],
        holds: ['지금 걸음: 따라가기의 몇 번째인지', '따라가는 칸: 어느 순서도의 몇 번째 칸인지'],
        api: ['자세히 보기(누른 것): 글 · 그림 · 표 · 원본', '따라가기(걸음 번호): 비출 상자와 한마디', '발표하기(): 창 하나씩 크게'],
        rules: ['장면에 "사용자가 보는 것"을 적으면 근거도 함께 적는다'],
        parts: [
          {id: 'side', n: '옆 칸', d: '누른 것의 글 · 그림 · 표 · 원본을 보여 준다', has: ['지금 보는 것: 누른 상자나 객체'], does: ['열기(제목, 내용): 오른쪽에 열린 칸'], fn: 'openPanel()', file: 'engine/v1/board.js'},
          {id: 'story', n: '이야기', d: '순서도를 장면으로 나눠 누가 무엇을 하는지 들려준다', has: ['장면: 사용자가 보는 것과 안에서 일어나는 일'], does: ['장면 보기(순서도, 장면 번호): 그 장면의 글과 칸'], fn: 'openUStory()', file: 'engine/v1/board.js'},
          {id: 'tour', n: '차례로 따라가기', d: '창과 상자를 하나씩 짚어 준다', has: ['지금 걸음: 몇 번째인지'], does: ['걸음 보기(걸음 번호): 비출 상자와 한마디'], fn: 'showStep()', file: 'engine/v1/board.js'},
          {id: 'pres', n: '발표 모드', d: '다른 것을 숨기고 지금 창만 크게 보인다', does: ['시작(): 첫 창', '넘기기(앞 · 뒤): 다음 창'], fn: 'startPres()', file: 'engine/v1/board.js'},
          {id: 'big', n: '그림 크게 보기', d: '그림을 누르면 화면 가득 띄운다', does: ['띄우기(그림, 이름): 화면 가득한 그림'], fn: 'openImg()', file: 'engine/v1/board.js'},
          {id: 'legend', n: '읽는 법', d: '색 · 모양 · 선이 무슨 뜻인지 알려 준다', fn: '#legend', file: 'engine/v1/board.js'}
        ],
        ports: [{id: 'board', n: '보드 화면', to: 'ac_canvas'}, {id: 'kinds', n: '종류 표', to: 'd_model'}],
        links: [['@board', 'side', '누른 상자'], ['story', 'side', '장면의 글'], ['side', 'big', '누른 그림'], ['story', '@board', '비출 칸'], ['tour', '@board', '비출 상자'], ['pres', '@board', '지금 창'], ['@kinds', 'legend', '색 · 모양 · 선 이름']],
        files: ['engine/v1/board.js', 'engine/v1/board.css']
      },
      ac_skill: {
        name: '보드 그리는 절차서', kind: '글',
        one: 'AI가 보드를 만들고 고칠 때 따르는 차례를 적은 글',
        what: '프로그램이 아니라 글 묶음입니다. 차례를 적은 글 하나와, 걸음마다 펼쳐 보는 글이 있습니다.',
        why: '누가 시켜도 같은 차례와 같은 규칙으로 보드가 나오게 하려고 적어 둔다.',
        how: ['자리를 정하고 틀을 베낀다', '앞면을 먼저 그린다', '코드를 읽고 내용을 적는다', '틀린 곳을 찾고, 열어서 보여 준다'],
        holds: ['새로 만드는 일곱 걸음', '고치는 차례', '적으면 안 되는 것: 키 · 비밀번호 · 서버 주소 · 사람 이름'],
        api: ['새로 만들기(프로젝트 폴더): 보드 한 장', '고치기(바뀐 코드): 바뀐 칸만 고친 보드', '계획서 뽑기(보드): 계획서와 분석서 초안'],
        rules: ['앞면이 없는 보드를 고칠 때는 앞면 두 장을 먼저 더하자고 한다', '계획서를 뽑을 때 보드에 없는 칸은 지어내지 않고 "아직"으로 남긴다'],
        calls: ['계획서 · 창 사진 · 다른 도구로 내보내기 — 따로 있는 작은 프로그램'],
        parts: [
          {id: 'steps', n: '새로 만드는 차례', d: '자리 정하기부터 보여 주기까지 일곱 걸음', fn: '새로 만들 때', file: 'skills/archi-board/SKILL.md'},
          {id: 'fix', n: '고치는 차례', d: '바뀐 코드를 찾아 그 칸만 고친다', fn: '고칠 때', file: 'skills/archi-board/SKILL.md'},
          {id: 'frame', n: '보드 틀', d: '베껴서 쓰는 빈 쪽. 엔진을 불러오는 줄이 들어 있다', file: 'skills/archi-board/assets/board.html'},
          {id: 'front', n: '앞면 그리는 법', d: '처음 보는 사람이 묻는 네 가지와 쉬운 말 규칙', has: ['네 질문: 무엇 · 누구 · 어떤 차례 · 무엇이 받쳐 주나', '5초 시험: 다 됐는지 사람이 보는 방법'], file: 'skills/archi-board/references/audience.md'},
          {id: 'read', n: '코드 읽는 법', d: '부품 → 오가는 길 → 데이터 차례로 찾는다', file: 'skills/archi-board/references/reading-code.md'},
          {id: 'form', n: '적는 꼴', d: '내용 파일에 무엇을 어떤 모양으로 적는지', file: 'skills/archi-board/references/data-format.md'},
          {id: 'plan', n: '계획서 뽑는 법', d: '보드에서 계획서와 분석서 초안을 뽑는다', file: 'skills/archi-board/references/plan.md'}
        ],
        ports: [{id: 'ask', n: '부탁', to: 'ba_agent'}, {id: 'check', n: '점검', to: 'ac_check'}, {id: 'out', n: '내용 파일', to: 'd_bdata'}],
        links: [['@ask', 'steps', '"보드 만들어 줘"'], ['@ask', 'fix', '"보드 업데이트해 줘"'], ['@ask', 'plan', '"계획서 뽑아 줘"'], ['steps', 'frame', '둘째 걸음'], ['steps', 'front', '셋째 걸음'], ['steps', 'read', '넷째 걸음'], ['steps', 'form', '다섯째 걸음'], ['steps', '@check', '여섯째 걸음'], ['fix', 'form', '고칠 칸'], ['form', '@out', '적은 내용']],
        files: ['skills/archi-board/SKILL.md', 'skills/archi-board/references/audience.md', 'skills/archi-board/references/reading-code.md', 'skills/archi-board/references/data-format.md', 'skills/archi-board/references/plan.md', 'skills/archi-board/assets/board.html']
      },
      ac_check: {
        name: '틀린 곳 찾는 도구', kind: '프로그램',
        one: '보드를 열지 않고도 잘못 적은 곳을 찾아 알려 준다',
        what: '내용 파일을 처음부터 끝까지 읽고, 빠진 칸 · 끊긴 선 · 어려운 말을 한 줄씩 알려 주는 작은 프로그램입니다.',
        why: 'AI가 잘못 적은 채로 "다 됐다"고 하지 않게 하려고 둔다.',
        how: ['엔진에서 종류 표를 읽고, 내용 파일을 읽는다', '창 · 상자 · 선 · 순서도 · 지도 · 차트를 차례로 본다', '꼭 고칠 것과 살펴볼 것을 나눠 한 줄씩 쓴다'],
        holds: ['꼭 고칠 것: 하나라도 있으면 실패로 끝난다', '살펴볼 것: 알려만 주고 막지 않는다'],
        api: ['점검하기(내용 파일): 틀린 곳의 목록과 개수'],
        fails: ['꼭 고칠 것이 하나라도 있으면 실패로 끝나, 다음 일이 이어지지 않는다'],
        rules: ['종류 표는 엔진의 것을 그대로 읽는다 — 엔진에 새 종류가 생겨도 이 도구를 고치지 않는다'],
        parts: [
          {id: 'load', n: '내용과 종류 표 읽기', d: '내용 파일을 읽고, 엔진에서 종류 표를 가져온다', has: ['종류 표: 쓸 수 있는 상자 · 선 · 차트의 이름'], fn: 'model', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'boxes', n: '창 · 상자 · 선 보기', d: '겹친 이름, 없는 창, 없는 상자로 가는 선을 찾는다', does: ['겹친 이름 찾기(이름 목록): 두 번 나온 이름'], fn: 'dup()', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'front', n: '쉬운 말과 글 길이 보기', d: '앞면 이름에 코드 말이 있는지, 글이 너무 긴지 본다', has: ['상자 수 한도: 한 장에 30개', '이름 길이 한도: 22자'], does: ['글 길이 보기(글, 한도): 줄이라는 말'], fn: 'CODEY · LONG()', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'flow', n: '순서도와 이야기 보기', d: '없는 줄로 가는 화살표, 차례가 뒤집힌 장면을 찾는다', fn: 'uid', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'maps', n: '두 지도 보기', d: '객체 지도와 데이터 지도에서 없는 것을 가리키는 칸을 찾는다', fn: 'OM · DMAP', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'chart', n: '차트 값 보기', d: '범위를 벗어난 값, 근거 없는 값, 돌고 도는 흐름을 찾는다', fn: 'isNum() · cyc()', file: 'skills/archi-board/scripts/check.mjs'},
          {id: 'tell', n: '알려 주기', d: '찾은 것을 한 줄씩 쓰고, 성공인지 실패인지로 끝난다', has: ['꼭 고칠 것: 한 줄에 하나', '살펴볼 것: 한 줄에 하나'], does: ['적어 두기(찾은 것): 한 줄'], fn: 'err() · warn()', file: 'skills/archi-board/scripts/check.mjs'}
        ],
        ports: [{id: 'data', n: '내용 파일', to: 'd_bdata'}, {id: 'kinds', n: '종류 표', to: 'd_model'}, {id: 'res', n: '틀린 곳 목록', to: 'ba_agent'}],
        links: [['@data', 'load', '적은 내용'], ['@kinds', 'load', '쓸 수 있는 종류'], ['load', 'boxes', '창 · 상자 · 선'], ['load', 'front', '이름과 글'], ['load', 'flow', '순서도'], ['load', 'maps', '객체 · 데이터'], ['load', 'chart', '차트 값'], ['boxes', 'tell', '찾은 것'], ['front', 'tell', '찾은 것'], ['flow', 'tell', '찾은 것'], ['maps', 'tell', '찾은 것'], ['chart', 'tell', '찾은 것'], ['tell', '@res', '틀린 곳 목록']],
        files: ['skills/archi-board/scripts/check.mjs']
      },
      ac_bundle: {
        name: '한 파일로 묶는 도구', kind: '프로그램',
        one: '보드를 파일 하나로 묶고, 묶은 파일에서 내용을 다시 꺼낸다',
        what: '묶는 프로그램과 꺼내는 프로그램 둘입니다. 묶은 파일은 인터넷이 없어도 열립니다.',
        why: '파일 하나만 보낼 수 있는 곳에서도 보드를 쓰고, 나중에 다시 고칠 수 있게 하려고 둔다.',
        how: ['내용 파일의 사진을 글로 바꿔 안에 넣는다', '엔진과 내용을 한 쪽에 차례로 넣는다', '꺼낼 때는 내용이 든 자리만 찾아 다시 파일로 쓴다'],
        api: ['묶기(보드 폴더): 묶은 한 파일', '꺼내기(묶은 한 파일): 내용 파일'],
        fails: ['묶은 보드가 아닌 파일을 넣으면 꺼낼 것이 없다고 알리고 멈춘다'],
        rules: ['묶은 파일은 저절로 새로워지지 않는다 — 엔진이 새로 나오면 다시 묶는다고 알린다'],
        parts: [
          {id: 'pic', n: '사진 넣기', d: '보드 폴더의 사진을 글로 바꿔 내용 안에 넣는다', does: ['사진 바꾸기(내용, 폴더): 사진까지 든 내용'], fn: 'inlineImages()', file: 'skills/archi-board/scripts/lib-inline-images.mjs'},
          {id: 'safe', n: '끊기지 않게 다듬기', d: '안에 넣은 글 때문에 쪽이 중간에 끊기지 않게 한다', does: ['다듬기(코드): 넣어도 되는 코드'], fn: 'guard()', file: 'skills/archi-board/scripts/inline.mjs'},
          {id: 'pack', n: '한 쪽으로 합치기', d: '제목 · 모양 · 내용 · 엔진을 차례로 넣어 파일로 쓴다', fn: 'html', file: 'skills/archi-board/scripts/inline.mjs'},
          {id: 'take', n: '내용 꺼내기', d: '묶은 파일에서 내용이 든 자리만 찾아 쓴다', fn: 'data', file: 'skills/archi-board/scripts/unpack.mjs'},
          {id: 'head', n: '머리 주석 챙기기', d: '묶은 파일 머리의 주석을 따로 두었다가 다시 붙인다', fn: 'head', file: 'skills/archi-board/scripts/unpack.mjs'}
        ],
        ports: [{id: 'data', n: '내용 파일', to: 'd_bdata'}, {id: 'eng', n: '엔진', to: 'ac_engine'}, {id: 'single', n: '묶은 한 파일', to: 'd_single'}],
        links: [['@data', 'pic', '적은 내용'], ['pic', 'safe', '사진까지 든 내용'], ['@eng', 'safe', '엔진 코드'], ['@eng', 'pack', '모양'], ['safe', 'pack', '넣어도 되는 코드'], ['pack', '@single', '새 파일'], ['@single', 'take', '묶은 쪽'], ['take', '@data', '꺼낸 내용'], ['take', 'head', '머리 주석'], ['head', 'pack', '다시 붙일 주석']],
        files: ['skills/archi-board/scripts/inline.mjs', 'skills/archi-board/scripts/unpack.mjs', 'skills/archi-board/scripts/lib-inline-images.mjs']
      },
      ac_engine: {
        name: '그림을 그려 주는 엔진', kind: '프로그램',
        one: '내용 파일을 읽어 보드를 그리고, 누르면 움직이게 한다',
        what: '브라우저에서 도는 프로그램입니다. 보드를 열 때마다 공개된 주소에서 받아 와서, 고치면 이미 만든 보드도 함께 바뀝니다.',
        why: '보드마다 그리는 코드를 베끼지 않고, 한 곳을 고치면 모든 보드가 좋아지게 하려고 나눴다.',
        how: ['내용 파일을 읽어 창 · 상자 · 선으로 나눈다', '창과 상자의 자리를 계산한다', '화면에 그리고, 선이 상자를 피해 가게 긋는다', '누르거나 끌면 비추고, 옮기고, 옆 칸을 연다'],
        holds: ['종류 표: 상자 · 선 · 층 · 차트의 이름과 모양', '보는 자리: 가로 · 세로 · 배율', '고른 쪽: 처음 보는 사람 또는 만드는 사람'],
        api: ['보드 그리기(내용 파일): 움직이는 보드 한 장', '창 열기(창 이름): 그 창이 크게 보인다', '객체 안 열기(객체 이름): 안쪽 그림과 표'],
        rules: ['이미 있는 칸의 뜻을 바꾸지 않는다 — 다른 사람의 보드가 깨진다', '바깥 부품을 쓰지 않는다'],
        calls: ['카드 메모를 적은 보드를 claude.ai에서 열었을 때만 — 그곳의 저장소'],
        parts: [
          {id: 'read', n: '내용 읽기', d: '내용 파일을 창 · 상자 · 선 · 순서도로 나눈다', has: ['창 목록: 보드에 놓을 창', '상자 목록: 창마다 든 상자', '선 목록: 어느 상자에서 어느 상자로'], fn: 'FRAMES · E · R · UC', file: 'engine/v1/board.js'},
          {id: 'place', n: '자리 계산', d: '창과 상자를 어디에 놓을지 정한다', does: ['창 안 자리 정하기(창 하나): 상자마다 자리와 크기', '창 늘어놓기(놓는 차례): 창마다 보드 위 자리'], fn: 'layout()', file: 'engine/v1/board.js',
            parts: [
              {id: 'view', n: '한 장 그림 놓기', d: '위에서 아래로 띠를 놓고, 띠 안에 상자를 줄 세운다', does: ['자리 정하기(창): 상자 자리와 창 높이'], fn: 'layoutView()', file: 'engine/v1/board.js'},
              {id: 'objs', n: '객체 지도 놓기', d: '묶음을 줄마다 놓고 그 안에 카드를 놓는다', does: ['자리 정하기(창): 카드 자리와 창 높이'], fn: 'layoutObjects()', file: 'engine/v1/board.js'},
              {id: 'data', n: '데이터 지도 놓기', d: '놓이는 곳마다 한 칸을 두고 데이터 카드를 쌓는다', does: ['자리 정하기(창): 카드 자리와 창 높이'], fn: 'layoutData()', file: 'engine/v1/board.js'},
              {id: 'time', n: '시간표 놓기', d: '시기를 가로로, 할 일을 그 아래 막대로 놓는다', does: ['자리 정하기(창): 막대 자리와 창 높이'], fn: 'layoutTime()', file: 'engine/v1/board.js'},
              {id: 'ins', n: '차트 창 놓기', d: '한 번 그려 보고 높이를 잰다', does: ['높이 재기(창): 차트 자리와 창 높이'], fn: 'layoutInsight()', file: 'engine/v1/board.js'},
              {id: 'line', n: '창 늘어놓기', d: '다 정한 창들을 열과 줄로 늘어놓는다', has: ['놓는 차례: 열 → 줄 → 창'], fn: 'arrange()', file: 'engine/v1/board.js'}
            ],
            links: [['view', 'line', '창 크기'], ['objs', 'line', '창 크기'], ['data', 'line', '창 크기'], ['time', 'line', '창 크기'], ['ins', 'line', '창 크기']]},
          {id: 'draw', n: '그리기', d: '창 · 상자 · 카드 · 순서도를 화면에 놓는다', does: ['작은 순서도 그리기(순서도, 객체): 카드에 넣을 그림'], fn: 'dataMap() · miniSeq() · renderNotes()', file: 'engine/v1/board.js'},
          {id: 'lines', n: '선 긋기', d: '남의 상자를 뚫지 않게 선의 길을 찾는다', has: ['이미 그은 선: 겹치지 않게 비켜 갈 자리'], does: ['곧은 길 찾기(상자 둘): 선 모양', '돌아갈 길 찾기(상자 둘, 사이에 있는 상자): 선 모양'], fn: 'vPath() · vAround()', file: 'engine/v1/board.js'},
          {id: 'chart', n: '세고 차트로 그리기', d: '상자 · 선 · 순서도를 세어 차트로 그린다', does: ['세기(내용, 무엇을 셀지): 값', '칸 색으로 그리기(값): 표', '막대로 그리기(값): 막대', '흐름으로 그리기(값): 띠'], fn: 'countIns() · insHeat() · insBar() · insSankey()', file: 'engine/v1/board.js'},
          {id: 'cam', n: '옮기고 키우기', d: '어디를 얼마나 크게 볼지 정하고 그리로 간다', has: ['보는 자리: 가로 · 세로 · 배율'], does: ['맞춰 보기(네모 하나): 다 들어오는 자리와 배율', '날아가기(보는 자리): 천천히 옮겨 간 화면', '키우고 줄이기(누른 곳, 배수): 새 배율'], fn: 'camFor() · fly() · zoomAt()', file: 'engine/v1/board.js'},
          {id: 'light', n: '누른 것 보여 주기', d: '이어진 것만 밝게 두고 옆 칸을 연다', has: ['누른 것: 상자나 객체 하나'], does: ['고르기(상자): 이어진 상자와 옆 칸의 글'], fn: 'select()', file: 'engine/v1/board.js',
            parts: [
              {id: 'focus', n: '이어진 것만 밝게', d: '나머지 상자에서는 색을 뺀다', does: ['비추기(상자 목록, 선 목록): 밝게 남은 상자'], fn: 'focusOn()', file: 'engine/v1/board.js'},
              {id: 'rep', n: '보고서 쓰기', d: '글 · 그림 · 표 · 원본을 차례로 엮는다', does: ['엮기(상자): 옆 칸에 넣을 글'], fn: 'repHTML()', file: 'engine/v1/board.js'},
              {id: 'inside', n: '객체 안 보여 주기', d: '안쪽 그림과 표 셋을 엮고, 부품을 누르면 더 들어간다', has: ['들어온 길: 객체 → 부품 → 부품 속'], does: ['들어가기(객체, 부품): 안쪽 그림과 표', '나오기(): 한 단계 앞'], fn: 'openIn()', file: 'engine/v1/board.js'},
              {id: 'impact', n: '바뀌면 다시 볼 곳 찾기', d: '두 칸 건너까지 이어진 것을 모은다', does: ['모으기(상자): 다시 볼 상자 · 객체 · 데이터 · 순서도 · 시험'], fn: 'impactOf()', file: 'engine/v1/board.js'},
              {id: 'panel', n: '옆 칸 열기', d: '만든 글을 오른쪽 칸에 넣고, 안의 단추를 잇는다', does: ['열기(제목, 글): 열린 옆 칸'], fn: 'openPanel()', file: 'engine/v1/board.js'}
            ],
            links: [['rep', 'panel', '엮은 글'], ['inside', 'panel', '안쪽 그림과 표'], ['impact', 'panel', '다시 볼 목록'], ['impact', 'focus', '비출 상자']]},
          {id: 'follow', n: '차례로 짚어 주기', d: '따라가기 · 순서도 · 이야기를 한 걸음씩 넘긴다', has: ['지금 걸음: 몇 번째인지', '따라가는 칸: 어느 순서도의 몇 번째 칸인지'], does: ['걸음 보기(걸음 번호): 비출 상자와 한마디', '순서도 칸 보기(칸 번호): 보내는 쪽과 받는 쪽'], fn: 'showStep() · ucStep() · openUStory()', file: 'engine/v1/board.js'}
        ],
        ports: [{id: 'in', n: '내용 파일', to: 'd_bdata'}, {id: 'out', n: '보드 화면', to: 'ac_canvas'}, {id: 'side', n: '옆 칸', to: 'ac_panel'}],
        links: [['@in', 'read', '적은 내용'], ['read', 'place', '창과 상자'], ['read', 'chart', '셀 것'], ['place', 'draw', '자리와 크기'], ['place', 'lines', '상자 자리'], ['chart', 'draw', '차트'], ['draw', '@out', '창과 상자'], ['lines', '@out', '선 모양'], ['cam', '@out', '보는 자리'], ['light', 'cam', '옮길 곳'], ['follow', 'cam', '옮길 곳'], ['follow', 'light', '비출 상자'], ['light', '@side', '글 · 그림 · 표']],
        files: ['engine/v1/board.js', 'engine/v1/board.css']
      },
      node_cdn: {
        name: '공개하고 점검하는 곳', kind: '바탕',
        one: '올릴 때마다 저절로 점검하고, 엔진과 보드를 공개한다',
        what: 'GitHub에 있는 저장소와, 거기에 붙은 자동 점검 · 공개 주소 · 플러그인 목록입니다.',
        why: '잘못된 엔진이 나가 다른 보드가 깨지는 일을 일찍 알아채고, 두 줄로 설치하게 하려고 둔다.',
        how: ['코드를 올리면 자동 점검이 보드 둘과 도구를 시험한다', '묶었다 꺼낸 내용이 처음과 같은지 맞춰 본다', '합친 코드가 공개 주소에 올라간다', '플러그인 목록에서 스킬을 받아 간다'],
        holds: ['엔진 · 스킬 · 보드의 원본', '공개된 주소'],
        api: ['점검하기(올린 코드): 초록이나 빨강', '내려 주기(주소): 엔진과 보드', '설치하기(명령 두 줄): 스킬과 훅'],
        fails: ['묶었다 꺼낸 파일이 한 글자라도 다르면 점검이 빨갛게 끝난다'],
        parts: [
          {id: 'ci', n: '자동 점검', d: '코드를 올릴 때마다 보드 둘과 도구를 시험한다', does: ['시험하기(올린 코드): 초록이나 빨강'], fn: 'check', file: '.github/workflows/check.yml'},
          {id: 'site', n: '공개 쪽 만들기', d: '엔진과 보드 둘을 첫 화면 하나로 묶는다', does: ['묶기(틀, 보드 둘): 공개할 첫 화면', '같은지 보기(): 원본과 다르면 실패'], fn: 'put()', file: 'tools/build-showcase.mjs'},
          {id: 'pages', n: '공개 주소', d: '누구나 열 수 있는 주소. GitHub Pages가 내려 준다', has: ['엔진 주소: 모든 보드가 받아 가는 곳'], file: 'index.html'},
          {id: 'market', n: '플러그인 목록', d: '두 줄 명령으로 스킬을 설치하게 한다', has: ['설치할 것: 스킬과 훅'], file: '.claude-plugin/marketplace.json'},
          {id: 'hook', n: '고치면 알려 주는 훅', d: '보드가 근거로 쓰는 파일을 고치면 메모를 남긴다', does: ['알리기(고친 파일): "보드도 다시 보라"는 메모'], fn: 'PostToolUse', file: 'hooks/hooks.json'}
        ],
        ports: [{id: 'push', n: '올린 코드', to: 'ba_builder'}, {id: 'check', n: '보드 점검', to: 'ac_check'}, {id: 'eng', n: '엔진 파일', to: 'ac_engine'}, {id: 'view', n: '보드 주소', to: 'ba_viewer'}, {id: 'ai', n: '스킬 설치', to: 'ba_agent'}],
        links: [['@push', 'ci', '올린 코드'], ['ci', '@check', '보드 둘'], ['ci', 'site', '원본과 같은지'], ['@eng', 'site', '엔진 코드'], ['site', 'pages', '첫 화면'], ['@eng', 'pages', '엔진 파일'], ['pages', '@view', '보드 주소'], ['market', '@ai', '스킬'], ['market', 'hook', '함께 설치'], ['hook', '@ai', '다시 보라는 메모']],
        files: ['.github/workflows/check.yml', 'tools/build-showcase.mjs', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'hooks/hooks.json']
      }
    },
    extra: [
      ['ac_skill', 'ac_engine', '적는 꼴을 맞춘다'],
      ['ac_check', 'ac_engine', '종류 표를 읽는다']
    ],
    usecaseNotes: {
      uc_first: {
        when: '공유받은 보드 주소를 브라우저로 열었을 때.',
        end: '앞면 첫 창이 열려 있다. 어느 쪽을 봤는지는 이 브라우저에만 남는다.',
        fail: '인터넷이 없어 엔진을 못 받으면, 엔진까지 넣어 묶은 한 파일로 연다.'
      },
      uc_eval: {
        when: '요구한 항목이 보드 어디에 답해졌는지 맞춰 볼 때.',
        end: '답한 칸과 "일부 · 아직"인 칸을 안다. 보드 내용은 바뀌지 않는다.',
        fail: '답하는 칸이 없는 요구는 "아직"으로 남는다.'
      },
      uc_create: {
        when: '프로젝트 폴더에서 "아키텍처 보드 만들어줘"라고 말한다.',
        must: ['점검한다'],
        end: '점검을 통과한 보드가 프로젝트의 보드 폴더에 남는다.',
        fail: '잘못이 남아 있으면 0개가 될 때까지 고친 뒤에 보여 준다.'
      },
      uc_explore: {
        when: '보드를 브라우저로 열었을 때.',
        end: '앞면 큰 그림을 읽고, 필요하면 따라가기와 뒷면으로 더 들어간다.',
        fail: '인터넷이 없어 엔진을 못 받으면 묶은 한 파일로 연다.'
      },
      uc_bundle: {
        when: '인터넷 없이 열거나 claude.ai 아티팩트로 공유해야 할 때.',
        end: '엔진까지 든 파일 하나가 생긴다. 꺼낼 때는 내용 파일이 생긴다.',
        fail: '묶은 보드가 아닌 파일이면 꺼낼 것이 없다고 알리고 멈춘다.'
      },
      uc_evolve: {
        when: '엔진이나 도구를 고쳐 저장소에 올릴 때.',
        must: ['자동 점검 — 올릴 때마다 보드 둘과 도구를 시험한다'],
        end: '새 엔진이 공개되고, 이미 만든 보드도 새 엔진을 받아 쓴다.',
        fail: '문법이 틀리거나 묶었다 꺼낸 내용이 다르면 자동 점검이 빨갛게 끝난다.'
      }
    },
    journey: ['uc_create', 'uc_explore', 'uc_bundle', 'uc_evolve']
  },

  // ───────── [데이터 지도 (dataMap)] ─────────
  dataMap: {
    flowNote: '말 한마디가 보드가 되고 파일로 묶이기까지',
    stores: [
      {id: 'st_repo', n: '내 프로젝트 폴더', l: 'app', life: '프로젝트와 함께 남는다', d: '보드를 만들면 생기는 폴더(docs/board).'},
      {id: 'st_skill', n: '공개 저장소', l: 'tec', life: '판이 바뀌어도 남는다', d: '절차서와 엔진의 원본이 있는 곳(GitHub).'},
      {id: 'st_browser', n: '보는 사람의 브라우저', l: 'app', life: '이 브라우저에만 남는다', d: '보드를 열었을 때 기억해 두는 것.'},
      {id: 'st_artifact', n: '묶은 파일과 claude.ai', l: 'tec', life: '다시 묶을 때까지', d: '파일 하나로 묶은 보드와, 올렸을 때 생기는 메모.'}
    ],
    data: [
      {
        id: 'd_bdata', st: 'st_repo', n: '보드 내용 파일', k: 'docs/board/board-data.js',
        one: '보드에 나오는 모든 것을 적은 파일 하나',
        shape: ['제목 · 처음 열 창', '창 · 상자 · 선', '순서도와 이야기', '객체 지도 · 데이터 지도', '차트 · 카드 · 따라가기 차례'],
        w: [['ba_agent', '새로 쓰거나 바뀐 칸만 고친다'], ['ac_bundle', '묶은 파일에서 다시 꺼내 쓴다']],
        r: [['ac_check', '틀린 곳을 찾으려고 읽는다'], ['ac_engine', '화면에 그리려고 읽는다'], ['ac_bundle', '한 파일로 묶으려고 읽는다']],
        lim: '앞면 한 장에 상자 25개 안쪽(30개를 넘으면 알려 준다), 이름은 22자 안쪽.',
        life: '프로젝트가 있는 동안 함께 고쳐진다.',
        never: '키 · 비밀번호 · 서버 주소 · 사람 이름과 연락처.',
        change: '고친 뒤에는 틀린 곳 찾는 도구를 다시 돌려 0개인지 본다.',
        tests: ['.github/workflows/check.yml']
      },
      {
        id: 'd_refs', st: 'st_skill', n: '절차서와 규칙 글', k: 'skills/archi-board/SKILL.md · references/',
        one: 'AI가 보드를 만들 때 따르는 차례와 규칙',
        shape: ['만드는 차례 · 고치는 차례', '앞면 그리는 법 — 네 질문과 쉬운 말', '코드 읽는 법 — 무엇부터 찾나', '적는 꼴 — 내용 파일의 칸'],
        w: [['ba_builder', '도구를 고칠 때 함께 고친다']],
        r: [['ba_agent', '보드를 만들거나 고칠 때 펼쳐 본다']],
        life: '도구와 함께 남는다.',
        change: '엔진에 새 칸이 생기면 적는 꼴과 절차서를 함께 고친다.'
      },
      {
        id: 'd_model', st: 'st_skill', n: '종류 표', k: 'engine/v1/board.js의 MODEL',
        one: '상자 · 층 · 선 · 차트에 쓸 수 있는 이름과 모양',
        shape: ['상자 종류 — 한글 이름 · 표준 이름 · 층 · 모양', '층 — 동기 · 전략 · 업무 · 프로그램 · 기술 · 이행', '선 종류 — 뜻과 표준 이름', '차트 종류 — 열지도 · 막대 · 흐름도'],
        w: [['ba_builder', '새 종류를 더할 때 고친다']],
        r: [['ac_engine', '색 · 모양 · 이름을 그릴 때 본다'], ['ac_check', '적은 종류가 있는 것인지 맞춰 본다']],
        life: '엔진과 함께 남는다. 더하기만 하고 지우지 않는다.',
        change: '이 표만 고치면 틀린 곳 찾는 도구도 새 종류를 안다.',
        tests: ['.github/workflows/check.yml']
      },
      {
        id: 'd_aud_pref', st: 'st_browser', n: '보던 쪽 기억', k: "localStorage 'archi-board:aud:<보드 제목>'",
        one: '앞면과 뒷면 가운데 마지막에 본 쪽',
        shape: ["고른 쪽 — 'view'(처음 보는 사람) 또는 'build'(만드는 사람)"],
        w: [['ac_shell', '보는 사람을 고르면 적는다']],
        r: [['ac_engine', '보드를 다시 열 때 그 쪽으로 시작한다']],
        life: '브라우저에서 사이트 데이터를 지울 때까지. 보는 자리와 배율은 적지 않는다.',
        never: '누가 봤는지, 무엇을 눌렀는지.'
      },
      {
        id: 'd_single', st: 'st_artifact', n: '묶은 한 파일', k: 'board.single.html',
        one: '엔진과 내용을 한 파일에 넣은 보드',
        shape: ['모양(CSS)', '보드 내용', '엔진'],
        w: [['ac_bundle', '엔진과 내용을 합쳐 만든다']],
        r: [['ba_viewer', '인터넷 없이 브라우저로 연다'], ['ac_bundle', '내용을 다시 꺼낼 때 읽는다']],
        life: '저절로 새로워지지 않는다. 엔진이 새로 나오면 다시 묶는다.',
        change: '묶는 쪽을 고치면, 다시 꺼낸 내용이 처음과 같은지 맞춰 본다.',
        tests: ['.github/workflows/check.yml']
      },
      {
        id: 'd_notes', st: 'st_artifact', n: '카드 메모', k: 'claude.ai의 저장소',
        one: '카드마다 적어 둔 할 일과 의견',
        shape: ['어느 카드인지', '메모 글', '끝냈는지', '적은 때'],
        w: [['ac_panel', '카드에서 적고, 끝냄을 표시하고, 지운다']],
        r: [['ac_panel', '카드를 그릴 때 함께 보인다']],
        life: 'claude.ai에 올린 보드에서만 생기고, 같은 주소로 다시 올리면 이어진다.'
      }
    ],
    flow: [
      {o: 'ba_agent', t: '코드를 읽고 적는다', d: '규칙 글을 보며 내용 파일을 쓴다', dm: ['d_refs', 'd_bdata']},
      {o: 'ac_check', t: '틀린 곳을 찾는다', d: '종류 표와 내용을 맞춰 본다', dm: ['d_model', 'd_bdata']},
      {o: 'ac_engine', t: '화면에 그린다', d: '내용을 읽어 그리고, 보던 쪽을 기억한다', dm: ['d_bdata', 'd_aud_pref']},
      {o: 'ac_bundle', t: '한 파일로 묶는다', d: '인터넷 없이 여는 파일을 만든다', dm: ['d_single', 'd_notes']}
    ]
  },

  // ───────── [판단 · 차트 (insights) — 열지도 · 막대 · 흐름도] ─────────
  insights: [
    {
      id: 'ins_ux_gap',
      f: 'arch_4tier',
      type: 'heatmap',
      t: '많이 이어진 부품',
      d: '부품에 이어진 선과, 순서도에 나온 칸을 센 수.',
      rows: ['ac_shell', 'ac_canvas', 'ac_panel', 'ac_skill', 'ac_check', 'ac_bundle', 'ac_engine', 'node_cdn'],
      cols: ['이어진 선', '순서도 칸'],
      count: ['links', 'steps'],
      rubric: [
        '이어진 선 — 그 부품에 닿는 선의 수',
        '순서도 칸 — 그 부품이 보내거나 받는 칸의 수'
      ],
      notes: [
        ['ac_engine', '이어진 선', '가장 많이 이어진다 — 고치면 모든 보드가 바뀐다']
      ],
      basis: [
        '보드를 열 때마다 선(relations)과 순서도(usecases)에서 센다'
      ]
    },
    {
      id: 'ins_status',
      f: 'roadmap',
      type: 'bar',
      t: '어디까지 만들었나',
      unit: '개',
      d: '상태를 적은 상자를 센 수.',
      count: 'state',
      basis: [
        '보드를 열 때마다 상자의 상태(s)에서 센다'
      ]
    },
    {
      id: 'ins_flow',
      f: 'objects',
      type: 'sankey',
      t: '누가 누구에게 일을 넘기나',
      unit: '번',
      d: '순서도의 요청을 센 수. 답과 거슬러 가는 요청은 뺐다.',
      count: 'calls',
      basis: [
        '보드를 열 때마다 순서도(usecases)에서 답이 아닌 칸을 센다',
        '객체 지도의 위에서 아래, 왼쪽에서 오른쪽으로 가는 것만'
      ]
    }
  ],

  // ───────── [교차 표 (matrix) — 4계층 부품 × 유즈케이스] ─────────
  matrixRows: [
    'ba_viewer',
    'ba_builder',
    'ba_agent',
    'ac_shell',
    'ac_canvas',
    'ac_skill',
    'ac_check',
    'ac_bundle',
    'ac_engine',
    'node_cdn'
  ],
  rowNames: {
    ba_viewer: '처음 보는 사람',
    ba_builder: '만드는 사람',
    ba_agent: '그리는 AI',
    ac_shell: '위쪽 띠',
    ac_canvas: '보드 화면',
    ac_skill: '보드 그리는 절차서',
    ac_check: '틀린 곳 찾는 도구',
    ac_bundle: '한 파일로 묶는 도구',
    ac_engine: '그림을 그려 주는 엔진',
    node_cdn: '공개하고 점검하는 곳'
  },

  // ───────── [읽는 법에 더할 설명 (legend)] ─────────
  legend: [
    '이 보드는 **archi-board 스킬 자체**를 설명하기 위해 만든 메타 아키텍처 보드입니다. **유저층 · 사용자 인터페이스 · 기능(BPMN) · 인프라**의 4계층 구조와 **8대 아키텍처 방법론 · UI/UX 모범사례**를 한 장에 담았습니다.',
    '외부 사용자를 위한 **쇼케이스 헤더 · 원클릭 설치 복사**(index.html)와 **플로팅 투어 배너 · 발표(슬라이드) 모드 · 조작 코치마크**(엔진 v1.3)까지 모두 실제 코드에 반영되었습니다.',
    '12/1에 **동적 그림 셋**(흐름 · 절차 · 유즈케이스), **정적 그림**(구성과 위치), **데이터 흐름**, **과목 요구 대응표 둘**(프로젝트 관리 계획서 · 요구사항 분석서)을 더했습니다. 위 띠의 동적 · 정적 · 데이터 흐름 · 과목 요구 단추로 바로 갑니다.'
  ],

  // ───────── [창 배치 (arrange) — 열 → 줄 → 창] ─────────
  arrange: [
    [['v_arch'], ['v_bpmn'], ['v_method'], ['v_insight']],
    [['v_design'], ['v_models']],
    [['v_flow'], ['v_proc'], ['v_usecase']],
    [['v_place'], ['v_dataflow'], ['objects'], ['data']],
    [['v_course_plan'], ['v_course_req']],
    [['bpmn_loop', 'roadmap'], ['arch_4tier'], ['practices'], ['matrix']]
  ]
};
