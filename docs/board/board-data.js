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
    'usecase-create': {light: 'models/usecase-create.webp', dark: 'models/usecase-create.dark.webp'},
    'usecase-maker': {light: 'models/usecase-maker.webp', dark: 'models/usecase-maker.dark.webp'},
    'scr-front': {light: 'models/scr-front.webp', dark: 'models/scr-front.dark.webp'},
    'scr-impact': {light: 'models/scr-impact.webp', dark: 'models/scr-impact.dark.webp'},
    'scr-doc': 'models/scr-doc.webp'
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
      title: '요구에서 시작해, 설계도가 다 채워질 때까지',
      button: '설계 지도',
      weight: 5,
      w: 1900,
      layout: 'view',
      map: true, // 설계 지도(엔진 1.7): 열 하나가 기능 하나의 줄기
      cols: 4,
      rows: {1: '요구', 2: '기능', 3: '정적', 4: '동적', 5: '구조', 6: '데이터', 7: '화면', 8: '확인', 9: '전체'},
      sub: '유스케이스 기반 분석 · 설계 — 칸을 누르면 그 줄기와 글 · 그림 · 표 · 원본',
      desc: '위에서 아래로 읽는다. 요구에서 기능이 나오고, 기능마다 정적 · 동적 모델로 분석하고 구조 · 데이터 · 화면을 설계한 뒤 확인한다. 칸을 누르면 그 기능의 줄기만 밝게 남는다.',
      why: '요구에서 시작해 설계가 채워지는 차례를 한 장에서 이어 보려고 둔다. 발표 모드가 이 창을 한 칸씩 채운다.'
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
    {f: 'v_models', id: 'md_layers', no: '6', k: '아키텍처', n: '층으로 나눈 그림', img: 'layers', lead: '화면 틀이 엔진을 부르고, 엔진이 보드 내용을 읽는다.', els: ['ps_proj', 'ps_engineurl'], to: ['md_er']},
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
    // 설계 지도: v_design — 열 하나가 기능 하나. rep는 옆 칸의 보고서(엔진 1.7). 표는 요구 칸 · 순서도 · 선에서 저절로 나오고, 여기에는 설명글 · 그림 · 원본과 저절로 안 나오는 줄만 쓴다
    // 1 요구
    {f: 'v_design', id: 'fr1', t: 'requirement', n: '코드를 읽어 구조를 한 장으로 그린다', sub: 'FR-1', s: 'done', row: 1, col: 0,
     no: 'FR-1', kind: 'func', accept: '프로젝트 코드로 만든 보드가 점검에서 잘못 0개이고, 브라우저에서 한 장으로 열린다.', verify: 'demonstration',
     rep: {dia: 'req_fr1', k: '요구분석 · 기능적 요구', img: 'req-fr1', cap: '요구 다이어그램: FR-1과 여기서 나온 유스케이스',
      p: ['구조를 설명하는 문서를 따로 써야 하는 것이 불편했습니다. 그래서 코드를 읽어 구조를 보드 한 장으로 그리는 것을 첫 요구로 정했습니다.', '"무엇을 하느냐"를 적은 것이라 기능적 요구입니다.', '부품, 오가는 길, 데이터 차례로 코드를 읽고, 코드에 있는 것만 상자와 선으로 옮깁니다.'],
      rows: [['불편했던 것', '구조를 설명하는 문서를 따로 써야 했다']],
      src: {t: '구조를 설명하는 문서를 따로 쓰지 않아도, "이 프로젝트 아키텍처 보드 만들어줘" 한마디로 브라우저에서 끌고 확대하며 볼 수 있는 지도가 생긴다.', at: 'README 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md'}}},
    {f: 'v_design', id: 'nf1', t: 'requirement', n: '엔진이 좋아지면 만든 보드도 좋아진다', sub: 'NFR-1', s: 'done', row: 1, col: 0,
     no: 'NFR-1', kind: 'nonfunc', accept: '보드 파일을 고치지 않고 열어도 새 엔진으로 그려진다.', verify: 'demonstration',
     rep: {dia: 'req_nfr1', k: '요구분석 · 비기능적 요구',
      p: ['새 기능이 나올 때마다 이미 만든 보드를 다시 만들고 싶지 않았습니다.', '무엇을 하느냐가 아니라 어떤 특성이어야 하느냐를 적은 것이라 비기능적 요구입니다.', '그래서 보드에는 내용만 두고, 그림을 그리는 엔진은 공용 주소에서 불러오게 했습니다.'],
      rows: [
       ['불편했던 것', '새 기능이 나오면 보드를 다시 만들어야 한다']
      ],
      src: {t: '엔진이 좋아지면 다시 만들지 않아도 보드가 바뀐다.', at: 'README · 업데이트가 저절로 되는 두 곳', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#업데이트가-저절로-되는-두-곳'}}},
    {f: 'v_design', id: 'fr2', t: 'requirement', n: '처음 보는 사람용과 만드는 사람용을 나눈다', sub: 'FR-2', s: 'done', row: 1, col: 1,
     no: 'FR-2', kind: 'func', accept: '전환 단추를 누르면 두 쪽이 바뀌고, 처음 보는 사람 쪽에는 앞면 창만 보인다.', verify: 'demonstration',
     rep: {dia: 'req_fr2', k: '요구분석 · 기능적 요구',
      p: ['만드는 사람용 지도만 있어서 처음 보는 사람은 첫 화면에서 길을 잃었습니다. 그래서 보드를 앞면과 뒷면으로 나누기로 했습니다.', '창마다 누가 볼지 정해 두고, 위 띠의 단추로 앞면과 뒷면을 바꿉니다.'],
      rows: [
       ['불편했던 것', '처음 보는 사람이 첫 화면에서 길을 잃었다']
      ],
      src: {t: '보드는 앞면과 뒷면이 있다. 위 띠의 처음 보는 사람 / 만드는 사람으로 바꾼다(엔진 1.2).', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_design', id: 'nf2', t: 'requirement', n: '5초 안에 무엇인지 안다', sub: 'NFR-2', s: 'part', row: 1, col: 1,
     no: 'NFR-2', kind: 'nonfunc', accept: '5초 뒤에 무엇이고 누구를 돕는지, 어떤 차례로 쓰는지를 자기 말로 답한다.', verify: 'demonstration',
     rep: {dia: 'req_nfr2', k: '요구분석 · 비기능적 요구', img: 'requirement', cap: '요구 둘: 왼쪽은 무엇을 하나, 오른쪽은 어떤 특성인가',
      p: ['처음 연 사람이 이것이 무엇이고 누구를 돕는지 바로 알아봐야 합니다. 제일 어려웠던 요구입니다. 확인하는 방법은 정했고, 사람에게 해 본 기록은 아직 없습니다.', '쉬워야 한다고만 쓰면 다 됐는지 확인할 수 없습니다. 그래서 5초 뒤에 물어볼 질문까지 정했습니다.'],
      rows: [
       ['불편했던 것', '처음 보는 사람이 못 알아봤다'],
       ['확인하는 차례', '5초 보여 주고 화면을 가린 다음 묻는다']
      ],
      src: {t: '처음 보는 사람 한 명에게 보드를 열어 주고 5초 뒤 화면을 가린 다음 묻는다.', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}}},
    {f: 'v_design', id: 'fr3', t: 'requirement', n: '요구가 바뀌면 다시 볼 곳을 알려 준다', sub: 'FR-3', s: 'done', row: 1, col: 2,
     no: 'FR-3', kind: 'func', accept: '요구를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 곳만 밝게 남는다.', verify: 'test', tests: ['rust/src/impact.rs'],
     rep: {dia: 'req_fr3', k: '요구분석 · 기능적 요구',
      p: ['요구 하나가 바뀌면 그림을 하나씩 찾아 고쳐야 했습니다. 그래서 다시 볼 곳을 보드가 알려 주기로 했습니다.', '채우는 상자에서 요구로 선을 이어 두면, 그 선을 따라 이어진 상자 · 객체 · 데이터 · 순서도 · 시험을 모읍니다.'],
      rows: [
       ['불편했던 것', '바뀔 때마다 그림을 하나씩 찾아 고쳤다']
      ],
      src: {t: '요구를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 상자 · 객체 · 데이터 · 순서도 · 시험이 함께 밝게 남는다.', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_design', id: 'fr4', t: 'requirement', n: '보드에서 분석서와 계획서를 만든다', sub: 'FR-4', s: 'done', row: 1, col: 3,
     no: 'FR-4', kind: 'func', accept: '보드 하나로 두 문서의 초안이 나오고, 보드에 없는 칸은 [아직]으로 남는다.', verify: 'test', tests: ['tools/test-plan.mjs'],
     rep: {dia: 'req_fr4', k: '요구분석 · 기능적 요구',
      p: ['그린 모델이 있으니 그것으로 문서까지 만들고 싶었습니다. 보드를 읽어 계획서와 분석서 초안을 쓰고, 보드에 없는 칸은 지어내지 않기로 했습니다.', '문서 항목마다 어느 칸을 읽을지 정해 두고, 보드 내용 파일 하나만 읽습니다.'],
      rows: [
       ['필요했던 것', '모델과 문서를 따로 쓰지 않는 것']
      ],
      src: {t: '보드에 그린 정적 그림 · 동적 그림 · 데이터 흐름 · 요구 상자를 읽어 프로젝트 관리 계획서 · 요구사항 분석서 초안(마크다운)을 쓴다.', at: 'README · 보드에서 계획서 뽑기', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#보드에서-계획서-뽑기'}}},
    // 2 기능 (유스케이스)
    {f: 'v_design', id: 'fn1', t: 'bservice', n: '보드를 만든다', sub: '유스케이스 · 만드는 사람', s: 'done', row: 2, col: 0,
     rep: {dia: [{dia: 'uc_all', hl: ['make', 'check']}, 'act_create'], k: '기능적 모델 · 유스케이스', of: 'uc_create', img: 'usecase-create', cap: '유스케이스 다이어그램: 만드는 사람이 보드를 만든다',
      p: ['만드는 사람이 한마디 하면 보드가 생기는 기능입니다. 만들 때는 점검이 반드시 들어가고, 잘못이 남아 있으면 고쳐서 다시 점검합니다.', '절차서를 읽고 내용 파일을 쓴 뒤, 점검에서 잘못이 0개가 되면 브라우저에 띄웁니다.'],
      src: {t: '점검한다. node <이 스킬 폴더>/scripts/check.mjs <자리>/board-data.js — 잘못이 0개가 될 때까지 고친다. 경고는 사용자에게 알린다', at: '보드 그리는 절차서 · 새로 만들 때 6번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'v_design', id: 'fn2', t: 'bservice', n: '따라가며 이해한다', sub: '유스케이스 · 처음 보는 사람', s: 'done', row: 2, col: 1,
     rep: {dia: [{dia: 'uc_all', hl: ['follow']}, 'act_follow'], k: '기능적 모델 · 유스케이스', of: 'uc_first', img: 'scr-front', cap: '실제 화면: 링크를 열면 처음 보이는 앞면 한 장 그림',
      p: ['처음 보는 사람이 링크를 열고 길을 잃지 않게 하는 기능입니다. 앞면 첫 창이 먼저 열리고, 흐름 따라가기가 창을 차례로 비춥니다.', '코드를 모르는 사람은 어디부터 봐야 할지 모르기 때문입니다.', '걸음마다 비출 창과 켤 상자, 설명 한두 문장을 적어 둡니다.'],
      src: {t: '이 사람들이 첫 화면에서 길을 잃지 않게 하는 것이 보드 앞면(layout: view)의 존재 이유다.', at: '보드의 객체 카드 · 처음 보는 사람', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_design', id: 'fn3', t: 'bservice', n: '다시 볼 곳을 찾는다', sub: '유스케이스 · 평가자', s: 'done', row: 2, col: 2,
     rep: {dia: [{dia: 'uc_all', hl: ['impact']}, 'act_impact'], k: '기능적 모델 · 유스케이스', of: 'uc_eval', img: 'scr-impact', cap: '실제 화면: 요구가 바뀌면 다시 볼 곳만 밝게 남는다',
      p: ['요구를 누르면 그 요구를 채운 칸이 나오고, 요구가 바뀌면 다시 봐야 할 칸만 밝게 남는 기능입니다.', '요구 하나가 여러 칸에 걸쳐 있어서, 사람이 하나씩 찾으면 빠뜨리기 쉽습니다.', '누른 요구에서 이어진 선을 두 걸음까지 따라가 모읍니다.'],
      src: {t: '요구가 바뀌었으면 요구 상자부터 고치고 "이 요구가 바뀌면"(터미널은 ab impact)으로 다시 볼 곳을 모은다.', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_design', id: 'fn4', t: 'bservice', n: '분석서를 뽑는다', sub: '유스케이스 · 만드는 사람', s: 'done', row: 2, col: 3,
     rep: {dia: [{dia: 'uc_all', hl: ['plan']}, 'act_plan'], k: '기능적 모델 · 유스케이스', of: 'uc_plan', img: 'scr-doc', cap: '실제 화면: 이 보드에서 뽑은 요구사항 분석서',
      p: ['지금까지 그린 모델로 요구사항 분석서와 프로젝트 관리 계획서의 초안을 뽑는 기능입니다. 보드에 없는 칸은 [아직]으로 남깁니다.', '같은 내용을 그림과 문서에 두 번 쓰지 않으려는 것입니다.', '먼저 점검하고, 창 사진을 찍고, 항목마다 정해 둔 보드 칸을 읽어 옮깁니다.'],
      src: {t: '보드에 없는 칸(팀 미팅 · 사람 이름 · 날짜 · 하드웨어 사양 · 리스크 대응 등)은 지어내지 않는다', at: '보드 그리는 절차서 · 계획서 뽑기 4번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#계획서-뽑기'}}},
    // 3 정적 다이어그램(클래스) — 그리개가 오면 dia로 그림을 붙인다
    {f: 'v_design', id: 'st1', t: 'bobject', n: '보드 · 창 · 상자 · 선', sub: '정적 다이어그램(클래스)', s: 'done', row: 3, col: 0,
     rep: {dia: 'cls_create', k: '정적 다이어그램(클래스)', table: 'class', img: 'class', cap: '정적 다이어그램(클래스): 보드가 창을, 창이 상자를 담고 선이 상자 둘을 잇는다',
      p: ['보드 한 장이 무엇으로 짜였는지 클래스 넷으로 나눴습니다. 어느 프로젝트를 그려도 이 넷은 바뀌지 않고 안에 든 내용만 바뀝니다.', '클래스로 먼저 정해 두면 무엇을 적을 수 있는지가 분명해집니다. 이 넷이 그대로 내용 파일의 칸이 됩니다.'],
      rows: [
       ['보드', ['제목', '한 줄 설명', '처음 열 창'], ['보는 쪽 바꾸기()', '전체 보기()'], '창을 담는다 (1 대 1..*)'],
       ['창', ['제목', '보는 사람', '답하는 질문'], '열기()', '상자를 담는다 (1 대 0..*)'],
       ['선', ['보내는 상자', '받는 상자', '관계'], '상자 잇기()', '상자를 잇는다 (0..* 대 2)'],
       ['상자', ['이름', '종류', '상태'], ['이어진 것 비추기()', '바뀌면 볼 곳()'], ['창이 담는다 (1 대 0..*)', '선이 잇는다 (0..* 대 2)']]
      ],
      src: {t: "['보내는 상자', '받는 상자', '관계']", at: '내용 파일 형식 · relations — 선', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#relations--선'}}},
    {f: 'v_design', id: 'st2', t: 'bobject', n: '걸음 · 창 · 상자', sub: '정적 다이어그램(클래스)', s: 'done', row: 3, col: 1,
     rep: {dia: 'cls_follow', k: '정적 다이어그램(클래스)', table: 'class',
      p: ['따라가기가 무엇으로 되어 있는지 클래스로 정했습니다. 걸음 하나가 비출 창과 켤 상자를 알고 있습니다.', '안내를 글로만 두면 어느 창 이야기인지 알 수 없습니다. 그래서 걸음이 창과 상자를 직접 가리킵니다.', '걸음은 내용 파일의 tour 칸에 차례로 적습니다.'],
      rows: [
       ['보드', ['제목', '처음 열 창'], '흐름 따라가기()', '따라가기 걸음을 차례로 가진다 (1 대 0..*)'],
       ['따라가기 걸음', ['제목', '설명 한두 문장'], ['보이기()', '다음() · 이전()'], ['창을 비춘다 (1..*)', '상자를 켠다 (0..*)']],
       ['창', ['제목', '보는 사람'], '열기()', '상자를 담는다 (1 대 0..*)'],
       ['상자', ['이름', '종류', '상태'], '이어진 것 비추기()', ['따라가기 걸음이 켠다 (0..*)', '창이 담는다 (1 대 0..*)']]
      ],
      src: {t: 'tour:  [{t: \'제목\', f: [\'loop\'], ids: [\'bp_write\'], p: \'설명 한두 문장\'}]', at: '내용 파일 형식 · flows · tour', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#flows--tour'}}},
    {f: 'v_design', id: 'st3', t: 'bobject', n: '요구 · 상자 · 선', sub: '정적 다이어그램(클래스)', s: 'done', row: 3, col: 2,
     rep: {dia: 'cls_impact', k: '정적 다이어그램(클래스)', table: 'class',
      p: ['요구는 상자의 한 종류입니다(일반화). 다시 볼 곳은 선을 따라가며 이어진 상자와 객체 · 데이터 · 순서도 · 시험을 모은 것입니다.', '요구를 상자와 따로 만들면 다른 상자와 선으로 이을 수 없습니다.', '요구에는 번호 · 인수 기준 · 확인 방법 · 시험 칸만 더하고, 나머지는 상자와 똑같이 씁니다.'],
      rows: [
       ['상자', ['이름', '종류', '상태', '바뀐 날'], '바뀌면 볼 곳()', ['선이 잇는다 (0..* 대 2)', '다시 볼 곳이 모은다 (1..*)']],
       ['선', ['보내는 상자', '받는 상자', '관계'], '—', '상자를 잇는다 (0..* 대 2)'],
       ['요구', ['번호', '기능 · 비기능', '인수 기준', '확인 방법', '시험'], '—', '상자의 한 종류'],
       ['다시 볼 곳', ['이어진 상자', '객체 · 데이터', '순서도', '시험 · 코드'], '비추기()', ['선을 따라간다', '상자를 모은다 (1..*)']]
      ],
      src: {t: '바로 이어진 상자 → 그 상자에서 한 번 더(동기 층으로는 올라가지 않는다) → 같은 id의 객체 → 그 객체가 쓰고 읽는 데이터', at: '내용 파일 형식 · 바뀌면 다시 볼 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#요구--바뀐-상자-엔진-16'}}},
    {f: 'v_design', id: 'st4', t: 'bobject', n: '보드 · 문서 · 창 사진', sub: '정적 다이어그램(클래스)', s: 'done', row: 3, col: 3,
     rep: {dia: 'cls_plan', k: '정적 다이어그램(클래스)', table: 'class',
      p: ['두 문서는 같은 틀에서 나옵니다. 문서는 보드를 읽기만 하고, 읽을 칸이 없으면 [아직]으로 남깁니다.', '머리와 빈칸 표시가 같아서 한 틀로 묶었습니다.', '틀이 항목 번호와 [아직] 표시를 맡고, 문서마다 읽을 칸만 다르게 적습니다.'],
      rows: [
       ['보드', ['창', '상자 · 선', '순서도', '객체 · 데이터'], '—', '문서가 읽는다'],
       ['문서', ['항목 차례', '남은 칸 [아직]', '붙일 그림'], ['머리 쓰기()', '아직 남기기()', '글로 내기()'], ['보드를 읽는다', '창 사진을 넣는다 (0..*)']],
       ['창 사진', ['창 id', '파일'], '—', '문서가 넣는다 (0..*)'],
       ['프로젝트 관리 계획서', ['서론 · 개발 계획', '팀 · 품질 · 환경', '산출물 · 리스크'], '—', '문서의 한 종류'],
       ['요구사항 분석서', ['행위자 · 유즈케이스', '정적 · 동적 모델', '제약 · 추적표'], '—', '문서의 한 종류']
      ],
      src: {t: '보드에 있는 것만 옮긴다. 보드에 없거나 일부만 있는 칸은 [아직]으로 남기고, 무엇이 없는지 한 줄로 쓴다.', at: '계획서 뽑기 규칙', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md'}}},
    // 4 동적 (시퀀스 · 상태)
    {f: 'v_design', id: 'dy1', t: 'bprocess', n: '말 한마디 뒤의 차례', sub: '시퀀스 다이어그램 · 아홉 칸', s: 'done', row: 4, col: 0,
     rep: {dia: 'seq_create', k: '동적 모델 · 시퀀스 다이어그램', of: 'uc_create', table: 'seq', img: 'sequence', cap: '시퀀스 다이어그램: 실선은 요청, 점선은 응답',
      p: ['"보드 만들어 줘" 한마디 뒤에 누가 누구에게 무엇을 보내는지 시간 순서로 그렸습니다. 4 ~ 7번은 잘못이 0개가 될 때까지 되풀이합니다. 표의 줄을 누르면 순서도에서 그 칸이 켜집니다.', '클래스만으로는 무엇이 먼저인지 보이지 않아서 오가는 차례를 따로 그렸습니다.'],
      src: {t: '엔진이 그린다. index.html이 공용 주소의 엔진(engine/v1/)을 불러와 데이터를 그린다.', at: 'README · 어떻게 동작하나 4번', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_design', id: 'dy2', t: 'bprocess', n: '처음 열기 · 화면의 상태', sub: '시퀀스 · 상태 다이어그램', s: 'done', row: 4, col: 1,
     rep: {k: '동적 모델 · 시퀀스와 상태', of: 'uc_first', table: 'seq',
      dia: [{dia: 'seq_follow', n: '시퀀스', table: 'seq'}, {dia: 'st_follow', n: '상태', img: 'state', cap: '상태 다이어그램: H는 닫으면 보던 쪽으로 돌아간다는 표시', table: 'state', rows: [
         ['시작', '보드를 연다', '—', '앞면 보기'],
         ['앞면 보기', '만드는 사람', '—', '뒷면 보기'],
         ['뒷면 보기', '처음 보는 사람', '—', '앞면 보기'],
         ['보는 중', '상자를 누름', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤'],
         ['상자를 비춤', '다른 상자', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤'],
         ['상자를 비춤', '빈 곳을 누름 · Esc', '—', '보던 쪽(H)'],
         ['보는 중', '흐름 따라가기를 누름', ['걸음의 창으로', '설명을 띄운다'], '따라가기 중'],
         ['따라가기 중', '다음 · 이전', ['걸음의 창으로', '설명을 띄운다'], '따라가기 중'],
         ['따라가기 중', '닫기 · Esc', '—', '보던 쪽(H)'],
         ['따라가기 중', '상자를 누름', ['이어진 것만 밝게', '옆 칸을 연다'], '상자를 비춤']
        ]}],
      p: ['링크를 열면 엔진을 불러와 앞면 첫 창을 띄우고, 따라가기를 누르면 창을 차례로 비춥니다. 누를 때마다 화면이 바뀌어서 상태 다이어그램도 그렸습니다.', '어느 상태에서든 Esc를 누르면 보던 쪽으로 돌아오게 정했습니다.'],
      src: {t: '처음 열 때 보여 줄 창 id. 없으면 처음 보는 사람 쪽에서는 첫 view 창', at: '내용 파일 형식 · 맨 위 칸', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#맨-위-칸'}}},
    {f: 'v_design', id: 'dy3', t: 'bprocess', n: '맞춰 보기 차례', sub: '시퀀스 다이어그램', s: 'done', row: 4, col: 2,
     rep: {dia: 'seq_impact', k: '동적 모델 · 시퀀스 다이어그램', of: 'uc_eval', table: 'seq',
      p: ['평가자가 요구 상자를 누르면 채운 칸이 나오고, "이 요구가 바뀌면"을 누르면 다시 볼 칸만 밝게 남습니다.', '답하는 칸이 없는 요구는 숨기지 않고 "아직"으로 남깁니다.'],
      src: {t: '보드에서 그 자리만 밝게 남고, 옆 칸에 목록이 나온다. 터미널에서는 ab impact <board-data.js> <id>가 같은 규칙으로 센다.', at: '내용 파일 형식 · 바뀌면 다시 볼 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#요구--바뀐-상자-엔진-16'}}},
    {f: 'v_design', id: 'dy4', t: 'bprocess', n: '뽑기 차례', sub: '시퀀스 다이어그램', s: 'done', row: 4, col: 3,
     rep: {dia: 'seq_plan', k: '동적 모델 · 시퀀스 다이어그램', of: 'uc_plan', table: 'seq',
      p: ['잘못이 있는 보드에서는 뽑지 않게 먼저 점검합니다. 그다음 창 사진을 찍고 두 문서를 뽑은 뒤, [아직]으로 남은 줄을 그대로 알립니다.', '잘못이 있는 보드로 뽑으면 그 잘못이 문서로 옮겨 가기 때문입니다.'],
      src: {t: '보드의 정적 그림 · 동적 그림 · 데이터 흐름 · 요구 상자를 읽어 두 문서의 항목 차례대로 마크다운 초안을 쓴다.', at: '보드 그리는 절차서 · 계획서 뽑기', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#계획서-뽑기'}}},
    // 5 구조
    {f: 'v_design', id: 'ar1', t: 'acomp', n: '틀 · 엔진 · 내용', sub: '층 셋', s: 'done', row: 5, col: 0, see: 'ac_engine',
     rep: {dia: 'cmp_create', k: '아키텍처 설계 · 층', table: 'layer', img: 'layers', cap: '층으로 나눈 그림: 틀이 엔진을 부르고, 엔진이 내용을 읽는다',
      p: ['맡은 일에 따라 세 층으로 나눴습니다. 그림을 그려 주는 엔진 한 곳만 고치면 모든 보드가 좋아지므로, NFR-1이 여기서 이루어집니다.', '엔진을 보드마다 복사해 두면, 고칠 때마다 모든 보드를 다시 만들어야 합니다.', '틀이 공용 주소의 엔진을 부르고, 엔진이 옆에 있는 내용 파일을 읽습니다.'],
      cols: ['층', '맡은 일', '고칠 때', '파일'],
      rows: [
       ['화면 틀', '브라우저로 여는 빈 틀', '그대로 둔다', 'index.html'],
       ['그림을 그려 주는 엔진', '내용을 읽어 그림을 그린다', '한 곳만 고치면 모든 보드가 좋아진다', 'engine/v1/'],
       ['보드 내용', '내 프로젝트의 상자와 선', '보드마다 다르다', 'board-data.js']
      ],
      src: {t: '보드는 두 파일이다. index.html이 엔진(engine/v1/board.js · board.css)과 데이터(board-data.js)를 불러온다.', at: '내용 파일 형식 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md'}}},
    {f: 'v_design', id: 'ar2', t: 'acomp', n: '전환 띠와 따라가기', sub: '맡는 곳 셋', s: 'done', row: 5, col: 1, see: 'ac_shell',
     rep: {dia: 'cmp_follow', k: '아키텍처 설계 · 맡은 일', table: 'layer',
      p: ['보는 쪽을 바꾸는 일과 길을 안내하는 일을 나눠 맡겼습니다. 둘 다 그림을 그려 주는 엔진 안에 있습니다.', '바꾸는 일과 안내하는 일이 섞이면 한쪽을 고칠 때 다른 쪽이 흔들립니다.', '따라가기가 걸음의 창을 카메라에 넘기면, 카메라가 그 창으로 옮겨 갑니다.'],
      cols: ['맡는 곳', '맡은 일', '엔진의 이름'],
      rows: [
       ['전환 띠', '보는 쪽을 바꾸고 기억한다', 'setMode'],
       ['따라가기', '걸음의 창과 상자를 차례로 비춘다', 'showStep'],
       ['카메라', '비출 창으로 옮겨 가고 크기를 맞춘다', 'fly · camFor']
      ],
      src: {t: 'view 창이 하나라도 있으면 위 띠에 전환이 생기고, 처음 보는 사람 쪽에서는', at: '내용 파일 형식 · frames — 창', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#frames--창'}}},
    {f: 'v_design', id: 'ar3', t: 'acomp', n: '영향 보기', sub: '맡는 곳 셋', s: 'done', row: 5, col: 2, see: 'ac_panel',
     rep: {dia: 'cmp_impact', k: '아키텍처 설계 · 맡은 일', table: 'layer',
      p: ['다시 볼 곳을 모으는 규칙은 하나이고, 보드와 터미널 두 곳에서 같은 규칙으로 씁니다.', '보드와 터미널의 답이 다르면 어느 쪽을 믿을지 알 수 없습니다.', '이어진 상자에서 시작해 객체 · 데이터 · 순서도 · 시험 차례로 모읍니다.'],
      cols: ['맡는 곳', '맡은 일', '이름'],
      rows: [
       ['모으기', '누른 상자에서 이어진 곳을 두 걸음까지 모은다', 'impactOf'],
       ['비추기', '모은 칸만 밝게 남기고 목록을 보여 준다', 'openImpact'],
       ['터미널 도구', '같은 규칙으로 목록을 낸다', 'ab impact']
      ],
      src: {t: 'ab impact <id> — 상자 하나(보통 요구)가 바뀌면 다시 볼 곳을 모은다. 엔진 1.6의 "바뀌면 다시 볼 곳"과 같은 규칙이다.', at: '보조 도구 ab · impact.rs 첫 줄', href: 'https://github.com/gamercross/archi-board/blob/main/rust/src/impact.rs'}}},
    {f: 'v_design', id: 'ar4', t: 'acomp', n: '계획서 뽑기', sub: '도구 셋', s: 'done', row: 5, col: 3, see: 'ac_skill',
     rep: {dia: 'cmp_plan', k: '아키텍처 설계 · 맡은 일', table: 'layer',
      p: ['엔진은 건드리지 않고, 보드 내용 파일을 읽는 도구를 따로 두었습니다.', '내용 파일만 있으면 되니 브라우저 없이도 문서를 뽑을 수 있습니다.', '사진은 먼저 따로 찍어 두고, 문서 쓰는 도구는 있는 사진만 그림 자리에 넣습니다.'],
      cols: ['맡는 곳', '맡은 일', '파일'],
      rows: [
       ['점검', '잘못이 있는 보드에서는 뽑지 않게 한다', 'check.mjs'],
       ['사진 찍기', '창마다 사진 한 장을 남긴다', 'shots.mjs'],
       ['문서 쓰기', '보드 칸을 문서 항목에 옮긴다', 'plan.mjs']
      ],
      src: {t: '먼저 점검한다: node <이 스킬 폴더>/scripts/check.mjs <자리>/board-data.js — 잘못이 있는 보드에서는 뽑지 않는다.', at: '보드 그리는 절차서 · 계획서 뽑기 1번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#계획서-뽑기'}}},
    // 6 데이터
    {f: 'v_design', id: 'da1', t: 'dobject', n: '선 테이블', sub: '다대다를 풀었다', s: 'done', row: 6, col: 0,
     rep: {dia: 'er_create', k: '데이터 설계 · ER', table: 'data', img: 'er', cap: 'ER 다이어그램: 상자와 상자의 M:N을 선 테이블로 풀었다',
      p: ['상자 하나는 여러 상자와 이어지고, 그 반대도 그렇습니다. 이 다대다(M:N)를 가운데 선 테이블 하나로 풀어 일대다 둘로 만들었습니다.', '다대다를 그대로 두면 두 상자가 어떤 사이인지 적을 자리가 없습니다.', '선 한 줄에 보내는 상자, 받는 상자, 관계를 적습니다.'],
      cols: ['선 테이블의 필드', '뜻', '실제 한 줄'],
      rows: [
       ['보내는 상자 id', '어느 상자에서 나가나 (외부 키)', '객체 지도 카드'],
       ['받는 상자 id', '어느 상자로 들어가나 (외부 키)', '정적 분석 · CRC 카드'],
       ['관계', '어떤 사이인가', '실현한다']
      ],
      src: {t: '[\'보내는 상자\', \'받는 상자\', \'관계\']', at: '내용 파일 형식 · relations — 선', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#relations--선'}}},
    {f: 'v_design', id: 'da2', t: 'dobject', n: '마지막에 본 쪽', sub: '이 브라우저에만', s: 'done', row: 6, col: 1,
     rep: {dia: 'obj_follow', k: '데이터 설계 · 저장하는 것', table: 'data',
      p: ['다시 열었을 때 보던 쪽이 먼저 나오게, 마지막에 본 쪽 하나만 이 브라우저에 남깁니다.', '만드는 사람이 열 때마다 다시 바꾸지 않게 하려는 것입니다.', '브라우저의 저장 칸에 보드 이름을 열쇠로 넣고, 보드를 열 때 읽습니다.'],
      rows: [
       ['열쇠', '보드 이름마다 하나'],
       ['값', '처음 보는 사람 · 만드는 사람 가운데 하나'],
       ['놓이는 곳', '보는 사람의 브라우저 (서버로 보내지 않는다)'],
       ['쓰는 때', '전환 단추를 누를 때'],
       ['읽는 때', '보드를 열 때'],
       ['남기지 않는 것', '누가 봤는지']
      ],
      src: {t: '앞면 첫 창이 열려 있다. 어느 쪽을 봤는지는 이 브라우저에만 남는다.', at: '보드의 순서도 설명 · 처음 열기', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_design', id: 'da3', t: 'dobject', n: '선 한 줄', sub: '따라가는 길', s: 'done', row: 6, col: 2,
     rep: {dia: 'obj_impact', k: '데이터 설계 · 따라가는 길', table: 'data',
      p: ['새 데이터를 만들지 않고, 이미 있는 선 한 줄을 거꾸로 따라가서 다시 볼 곳을 찾습니다.', '요구와 상자의 이음을 따로 한 번 더 적으면 두 곳이 어긋날 수 있습니다.', '선의 양쪽 끝을 보고 이어진 상자로 건너갑니다.'],
      cols: ['필드', '이 보드의 예', '무엇에 쓰나'],
      rows: [
       ['보내는 상자', '다시 볼 곳을 찾는다', '요구를 채우는 쪽'],
       ['받는 상자', '요구가 바뀌면 다시 볼 곳을 알려 준다', '바뀐 요구'],
       ['관계', '실현한다', '이 선을 따라 다시 볼 곳을 모은다']
      ],
      src: {t: '채우는 상자 → 요구는 realization 선이다', at: '내용 파일 형식 · 요구', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#요구--바뀐-상자-엔진-16'}}},
    {f: 'v_design', id: 'da4', t: 'dobject', n: '보드 → 문서', sub: '칸마다 읽는 곳', s: 'done', row: 6, col: 3,
     rep: {dia: 'dfd_plan', k: '데이터 설계 · 옮기는 규칙', table: 'data', std: '항목마다 어느 보드 칸을 읽는지 정해 둔 규칙',
      p: ['문서 항목마다 어느 보드 칸에서 읽을지 정했습니다. 같은 보드에서는 늘 같은 글이 나옵니다.', '항목마다 사람이 골라 옮기면 뽑을 때마다 글이 달라집니다.', '읽는 규칙을 문서 한 장에 적어 두고 도구가 그대로 따릅니다.'],
      cols: ['보드 칸', '문서 항목'],
      rows: [
       ['요구 상자', '분석서 6 요구사항 추적표'],
       ['순서도', '분석서 3.3 동적 분석'],
       ['객체 카드', '분석서 3.2 CRC 카드'],
       ['데이터', '계획서 6.1 산출물 정의'],
       ['판단 열지도', '계획서 7.1 리스크 관리'],
       ['없는 칸', '[아직]']
      ],
      src: {t: '날짜. 없으면 [아직]으로 둔다 — 같은 보드면 늘 같은 글이 나온다', at: '계획서 뽑기 규칙 · 쓰는 법', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md'}}},
    // 7 화면
    {f: 'v_design', id: 'ui1', t: 'aiface', n: '앞면 · 뒷면 전환', sub: '가시성 · 피드백', s: 'done', row: 7, col: 0,
     rep: {k: 'UI 설계 · 화면', table: 'screen', img: 'screen', cap: '화면 그림: 눌린 단추와 밝게 남은 상자',
      p: ['만든 보드를 사람이 만나는 화면입니다. 지금 어느 쪽인지 보이고, 누르면 바로 알려 주게 정했습니다.', '지금 어느 쪽인지 모르면, 찾던 창이 왜 안 보이는지 알 수 없습니다.', '눌린 단추는 바탕과 굵기를 다르게 하고, 이어지지 않은 상자는 색을 뺍니다.'],
      cols: ['지킬 것', '뜻', '이 화면에서'],
      rows: [
       ['가시성', '지금 상태가 보인다', '눌린 단추 = 처음 보는 사람 쪽'],
       ['피드백', '누르면 바로 알려 준다', '이어진 선과 상자만 밝게 남는다']
      ],
      src: {t: '위 띠의 처음 보는 사람 / 만드는 사람 전환이 둘을 나눈다(엔진 1.2).', at: '보드 그리는 절차서 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md'}}},
    {f: 'v_design', id: 'ui2', t: 'aiface', n: '앞면 한 장 그림', sub: '처음 열리는 화면', s: 'done', row: 7, col: 1,
     rep: {k: 'UI 설계 · 화면', table: 'screen', img: 'scr-front', cap: '실제 화면: 앞면 한 장 그림',
      p: ['링크를 열면 이 화면부터 나옵니다. 왼쪽 줄 이름을 위에서 아래로 읽으면 누가 쓰고 무엇이 받쳐 주는지 보입니다.', '처음 보는 사람이 부품 지도부터 보면 길을 잃습니다.', '시작 창을 하나 정해 두고, 상자 이름은 쉬운 말로 짧게 씁니다.'],
      cols: ['보이는 것', '누르면'],
      rows: [
       ['왼쪽에 줄 이름, 줄마다 상자', '상자를 누르면 설명이 옆 칸에 열린다'],
       ['위 띠의 보는 쪽 단추', '만드는 사람 쪽으로 바뀐다'],
       ['흐름 따라가기 단추', '창을 차례로 비추며 설명을 띄운다']
      ],
      src: {t: '누가 쓰고 → 무엇을 받고 → 어떤 차례로 하고 → 무엇이 받쳐 주나를 위에서 아래로 띠 하나씩.', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_design', id: 'ui3', t: 'aiface', n: '이어진 것만 밝게', sub: '다시 볼 곳 비추기', s: 'done', row: 7, col: 2,
     rep: {k: 'UI 설계 · 화면', table: 'screen', img: 'scr-impact', cap: '실제 화면: "이 요구가 바뀌면"을 누른 뒤',
      p: ['나머지 칸은 색을 빼고, 다시 볼 칸만 색이 남게 했습니다. 글은 모두 읽을 수 있습니다.', '나머지를 지워 버리면 전체에서 어디쯤인지 알 수 없습니다.', '상자의 자리는 그대로 두고 바탕과 글의 색만 바꿉니다.'],
      cols: ['보이는 것', '누르면'],
      rows: [
       ['색이 남은 칸 = 다시 볼 곳', '그 칸의 설명이 열린다'],
       ['옆 칸의 목록: 상자 · 객체 · 데이터 · 순서도 · 시험', '그 자리로 옮겨 간다'],
       ['빈 곳', '누르면 모두 다시 밝아진다']
      ],
      src: {t: '보드에서 밝게 남은 곳이 그 자리다.', at: '그림을 그려 주는 엔진 · 다시 볼 곳 비추기', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'v_design', id: 'ui4', t: 'aiface', n: '인쇄용 문서', sub: '브라우저로 열어 인쇄', s: 'done', row: 7, col: 3,
     rep: {k: 'UI 설계 · 화면', table: 'screen', img: 'scr-doc', cap: '실제 화면: 이 보드에서 뽑은 요구사항 분석서',
      p: ['뽑은 글을 A4로 인쇄할 수 있는 문서로도 씁니다. [아직]인 칸은 눈에 띄게 표시합니다.', '마크다운만으로는 표와 그림이 인쇄할 모양으로 보이지 않습니다.', '같은 글을 옮기면서 표와 사진을 A4 폭에 맞춥니다.'],
      cols: ['보이는 것', '하면'],
      rows: [
       ['항목 번호와 표 · 그림', '브라우저에서 인쇄하면 PDF가 된다'],
       ['[아직] 표시', '사람이 채울 칸을 바로 찾는다'],
       ['문서 끝의 남은 칸 목록', '하나씩 채우고 지운다']
      ],
      src: {t: '--html은 PDF로 인쇄할 수 있는 A4 문서를 함께 쓴다.', at: 'README · 보드에서 계획서 뽑기', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#보드에서-계획서-뽑기'}}},
    // 8 확인
    {f: 'v_design', id: 'ok1', t: 'assessment', n: '점검 잘못 0개 → 배포', sub: '자동 점검', s: 'done', row: 8, col: 0,
     rep: {dia: 'act_deploy', k: '확인 · 점검과 배포', table: 'check',
      p: ['보드를 만들면 잘못이 0개가 될 때까지 고칩니다. 저장소에 올리면 자동 점검이 돌고, 병합하면 공개 주소에 올라갑니다.', '그림을 눈으로만 보면 없는 상자를 가리키는 선을 놓치기 쉽습니다.', '브라우저 없이 내용 파일을 읽어 찾고, 저장소에서도 같은 점검을 돌립니다.'],
      rows: [
       ['점검', '없는 id · 잘못된 종류 · 빠진 근거를 찾는다'],
       ['자동 점검', '올릴 때마다 보드 둘과 도구를 시험한다'],
       ['병합 규칙', '자동 점검이 초록이어야 main에 병합된다 (예외 없음)'],
       ['병합한 PR', '서른 개 넘게'],
       ['배포', '실패한 적 없음']
      ],
      src: {t: '잘못이 0개가 될 때까지 고친다.', at: '보드 그리는 절차서 · 새로 만들 때 6번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'v_design', id: 'ok2', t: 'assessment', n: '5초 시험', sub: '방법만 정함', s: 'todo', row: 8, col: 1,
     rep: {dia: 'act_5sec', k: '확인 · 사람에게 묻기', table: 'check',
      p: ['확인하는 방법은 정했지만 사람에게 해 본 기록은 아직 없습니다. 통과는 사람이 정합니다.', '만든 사람은 이미 알고 있어서 스스로 판정할 수 없습니다.', '막힌 질문이 있으면, 그 질문에 답하는 그림부터 고칩니다.'],
      rows: [
       ['하는 법', '5초 보여 주고 화면을 가린 다음 묻는다'],
       ['묻는 것 1', '이게 무엇이고, 누구를 돕나요?'],
       ['묻는 것 2', '쓰는 사람은 어떤 차례로 쓰나요?'],
       ['통과', '둘 다 자기 말로 답한다'],
       ['지금', '아직 — 해 본 기록이 없다']
      ],
      src: {t: '둘 다 자기 말로 답하면 통과다. 막힌 곳은 그 질문에 답하는 그림이 없거나 말이 어려운 것이다 — 그 상자부터 고친다.', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}}},
    {f: 'v_design', id: 'ok3', t: 'assessment', n: '영향 시험', sub: '자동 시험', s: 'done', row: 8, col: 2,
     rep: {dia: 'act_t_impact', k: '확인 · 자동 시험', table: 'check',
      p: ['다시 볼 곳을 규칙대로 모으는지 작은 보드를 만들어 시험합니다. 올릴 때마다 자동으로 돕니다.', '규칙이 조금만 바뀌어도 다시 볼 곳이 빠질 수 있습니다.', '모아야 할 상자를 미리 적어 두고, 나온 결과와 같은지 봅니다.'],
      rows: [
       ['넣는 것', '상자 일곱과 선 여섯인 작은 보드'],
       ['확인하는 것 1', '이어진 상자를 두 걸음까지 따라간다'],
       ['확인하는 것 2', '목표에서 멈추고 더 번지지 않는다'],
       ['확인하는 것 3', '객체 · 데이터 · 순서도 · 시험이 함께 나온다']
      ],
      src: {t: '목표 g에서 g2로는 건너가지 않는다, db는 세 걸음이라 빠진다', at: '보조 도구 ab · impact.rs의 시험', href: 'https://github.com/gamercross/archi-board/blob/main/rust/src/impact.rs'}}},
    {f: 'v_design', id: 'ok4', t: 'assessment', n: '빈칸은 [아직]', sub: '자동 시험', s: 'done', row: 8, col: 3,
     rep: {dia: 'act_t_plan', k: '확인 · 자동 시험', table: 'check',
      p: ['보드 둘에서 문서를 뽑아 항목 차례와 빈칸 표시를 시험합니다. 저장소에 둔 견본이 지금 보드와 다르면 자동 점검이 멈춥니다.', '빈칸을 그럴듯하게 채우면 틀린 문서가 됩니다.', '보드를 고치면 견본도 다시 뽑아 함께 올립니다.'],
      rows: [
       ['항목 차례', '샘플 문서의 차례와 같은지 본다'],
       ['빈칸', '보드에 없는 칸이 [아직]으로 남는지 본다'],
       ['그림', '창 사진이 그림 자리에 들어갔는지 본다'],
       ['견본', '저장소의 견본이 지금 보드와 같은지 본다']
      ],
      src: {t: '계획서 뽑기 — 항목 차례 · [아직] 칸 · 견본이 지금 보드와 같은지', at: '자동 점검 설정 · check.yml', href: 'https://github.com/gamercross/archi-board/blob/main/.github/workflows/check.yml'}}},
    // 9 전체 — 기능 넷에서 나온 클래스를 모은 한 장
    {f: 'v_design', id: 'ca1', t: 'bobject', n: '전체 클래스 다이어그램', sub: '기능 넷에서 나온 클래스를 모은 한 장', s: 'done', row: 9, col: 0, span: 4,
     rep: {dia: 'cls_all', k: '정적 다이어그램(클래스) · 시스템 전체', table: 'class',
      p: ['기능 넷에서 나온 클래스를 모은 한 장입니다. 보드 · 창 · 상자 · 선이 바탕이고, 따라가기 걸음과 다시 볼 곳과 문서가 그 바탕을 씁니다.', '기능마다 따로 그리면 같은 클래스가 서로 맞는지 보이지 않습니다.', '네 장에 나온 클래스를 이름으로 모으고, 가진 것과 하는 일을 합쳤습니다.'],
      rows: [
       ['보드', ['제목', '한 줄 설명', '처음 열 창'], ['보는 쪽 바꾸기()', '전체 보기()', '흐름 따라가기()'], ['창을 담는다 (1 대 1..*)', '따라가기 걸음을 차례로 가진다 (1 대 0..*)']],
       ['창', ['제목', '보는 사람', '답하는 질문'], '열기()', '상자를 담는다 (1 대 0..*)'],
       ['상자', ['이름', '종류', '상태', '바뀐 날'], ['이어진 것 비추기()', '바뀌면 볼 곳()'], '창이 담는다 (1 대 0..*)'],
       ['선', ['보내는 상자', '받는 상자', '관계'], '상자 잇기()', '상자를 잇는다 (0..* 대 2)'],
       ['요구', ['번호', '기능 · 비기능', '인수 기준', '확인 방법', '시험'], '—', '상자의 한 종류'],
       ['따라가기 걸음', ['제목', '설명 한두 문장'], ['보이기()', '다음() · 이전()'], ['창을 비춘다 (1..*)', '상자를 켠다 (0..*)']],
       ['다시 볼 곳', ['이어진 상자', '객체 · 데이터', '순서도', '시험 · 코드'], '비추기()', ['선을 따라간다', '상자를 모은다 (1..*)']],
       ['문서', ['항목 차례', '남은 칸 [아직]', '붙일 그림'], ['머리 쓰기()', '아직 남기기()', '글로 내기()'], ['보드를 읽는다', '창 사진을 넣는다 (0..*)']],
       ['프로젝트 관리 계획서', ['서론 · 개발 계획', '팀 · 품질 · 환경', '산출물 · 리스크'], '—', '문서의 한 종류'],
       ['요구사항 분석서', ['행위자 · 유즈케이스', '정적 · 동적 모델', '제약 · 추적표'], '—', '문서의 한 종류'],
       ['창 사진', ['창 id', '파일'], '—', '문서가 넣는다 (0..*)']
      ],
      src: {t: '보드는 두 파일이다.', at: '내용 파일 형식 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md'}}},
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
    {f: 'v_proc', id: 'pm_start', t: 'bevent', n: '"보드 만들어 줘"', sub: '만들기 · 시작', s: 'done', row: 1, col: 0,
     rep: {k: '만들기 · 시작', dia: 'act_create', table: 'work',
      p: ['사람이 프로젝트 폴더에서 "보드 만들어 줘"라고 말하면 만들기가 시작됩니다.', 'AI는 바로 그리지 않고 절차서부터 읽습니다. 어디에 만들고, 무엇부터 그리고, 언제 끝난 것인지가 거기 적혀 있습니다.'],
      rows: [
       ['누가', '만드는 사람'],
       ['받는 것', '—'],
       ['하는 일', 'Claude Code에 한마디 한다'],
       ['넘기는 것', '그리는 AI에게 할 일'],
       ['잘못되면', '프로젝트 폴더가 아니면 읽을 코드가 없다']
      ],
      src: {t: '그다음 프로젝트 폴더에서 "이 프로젝트 아키텍처 보드 만들어줘"라고 말하면 된다. 결과는 docs/board/에 생긴다.', at: 'README · 설치', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#설치--claude-code에서-두-줄'}}},
    {f: 'v_proc', id: 'pe_start', t: 'bevent', n: '코드나 요구가 바뀜', sub: '고치기 · 훅 메모', s: 'done', row: 1, col: 2,
     rep: {k: '고치기 · 시작', table: 'work',
      p: ['코드나 요구가 바뀌면 고치기가 시작됩니다. 사람이 "보드 업데이트해줘"라고 말해도 되고, 훅이 먼저 알려 주기도 합니다.', '훅은 정해진 때에 저절로 도는 작은 프로그램입니다. Claude가 고친 파일을 보드가 근거로 쓰고 있으면 "보드도 다시 보라"는 메모를 남깁니다.', '훅은 일을 막지 않고, 같은 파일은 한 번의 대화에서 한 번만 알립니다.'],
      rows: [
       ['누가', '만드는 사람 · 훅'],
       ['받는 것', '고친 파일의 이름'],
       ['하는 일', '보드가 그 파일을 근거로 쓰는지 찾는다'],
       ['넘기는 것', '"보드도 다시 보라"는 메모와 다시 볼 상자 이름'],
       ['잘못되면', '보드가 없거나 그 파일이 보드에 안 나오면 아무 말도 하지 않는다']
      ],
      src: {t: '일을 막지 않는다 — 늘 exit 0. 같은 세션에서 같은 파일은 한 번만 알린다.', at: '훅 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/board-hook.mjs'}}},
    {f: 'v_proc', id: 'pu_start', t: 'bevent', n: '묶은 한 파일만 있다', sub: '꺼내기', s: 'done', row: 1, col: 4,
     rep: {k: '꺼내기 · 시작', table: 'work',
      p: ['내용 파일은 없고, 엔진까지 넣어 묶은 파일 하나만 남아 있을 때 시작합니다. 예를 들어 claude.ai에 올린 보드만 있는 때입니다.', '묶은 파일은 엔진과 내용이 섞여 있어 바로 고치기 어렵습니다. 그래서 내용만 다시 꺼내는 길을 두었습니다.'],
      rows: [
       ['누가', '만드는 사람'],
       ['받는 것', '묶은 한 파일(html)'],
       ['하는 일', '내용을 고쳐 달라고 말한다'],
       ['넘기는 것', '그리는 AI에게 할 일'],
       ['잘못되면', '이 도구로 묶은 파일이 아니면 꺼낼 수 없다']
      ],
      src: {t: '묶은 파일만 남아 있으면 unpack.mjs가 데이터를 꺼내 주므로, 고친 뒤 다시 묶을 수 있다.', at: 'README · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#인터넷-없이--claudeai-아티팩트로'}}},

    {f: 'v_proc', id: 'pm_q1', t: 'assessment', n: '내용 파일이 이미 있나?', sub: '판단', row: 2, col: 0,
     rep: {k: '만들기 · 갈림길', table: 'branch',
      p: ['이 프로젝트에 보드가 벌써 있는지 먼저 봅니다.', '있는데 새로 만들면 지금까지 다듬은 글과 표시가 사라집니다. 그래서 내용 파일이 있으면 만들기를 멈추고 고치기로 갑니다.'],
      rows: [
       ['예이면', '고치기로 간다. 바뀐 칸만 손본다'],
       ['아니면', '자리를 정하고 틀을 복사한다'],
       ['어떻게 아나', 'docs/board/ 폴더에 board-data.js 파일이 있는지 본다']
      ],
      src: {t: 'const boardFile = path.join(root, \'docs\', \'board\', \'board-data.js\');', at: '훅 · 보드가 있는지 보는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/board-hook.mjs'}}},
    {f: 'v_proc', id: 'pm_y1', t: 'bprocess', n: '고치기로 간다', sub: '예 →', s: 'done', row: 2, col: 1,
     rep: {k: '만들기 · 하는 일', table: 'work',
      p: ['보드가 이미 있으니 새로 만들지 않고 고치기 줄기로 넘어갑니다.', '고치기에서는 지금 보드를 먼저 읽고, 코드와 달라진 곳만 찾아 고칩니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '이미 있는 내용 파일'],
       ['하는 일', '지금 보드를 읽고 달라진 곳을 찾는다'],
       ['넘기는 것', '고칠 칸의 목록'],
       ['잘못되면', '보드에 앞면이 없으면, 앞면 두 장을 먼저 더하자고 사람에게 말한다']
      ],
      src: {t: '코드가 바뀌었으면 바뀐 부품 · 데이터 · 순서만 다시 읽어 그 칸을 고치고, 6번 점검을 다시 돈다.', at: '보드 그리는 절차서 · 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#고칠-때'}}},
    {f: 'v_proc', id: 'pe_q1', t: 'assessment', n: '요구가 바뀌었나?', sub: '판단', row: 2, col: 2,
     rep: {k: '고치기 · 갈림길', table: 'branch',
      p: ['바뀐 것이 요구(무엇을 해야 하는지)인지, 코드만인지 가릅니다.', '요구가 바뀌면 이어진 그림이 여럿 흔들립니다. 코드만 바뀌었으면 그 부품의 칸만 보면 됩니다. 손볼 범위가 달라서 먼저 묻습니다.'],
      rows: [
       ['예이면', '요구 상자부터 고치고, 다시 볼 곳을 비춘다'],
       ['아니면', '바뀐 칸만 다시 읽는다'],
       ['어떻게 아나', '요구 문서의 문장이나 번호가 바뀌었는지 본다']
      ],
      src: {t: '요구가 바뀌면 요구 상자를 먼저 고치고', at: '보드 그리는 절차서 · 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#고칠-때'}}},
    {f: 'v_proc', id: 'pe_y1', t: 'bprocess', n: '요구 상자부터 고친다', sub: '예 → 영향 보기', s: 'done', row: 2, col: 3,
     rep: {k: '고치기 · 하는 일', dia: 'act_impact', table: 'work',
      p: ['바뀐 요구의 상자를 먼저 고친 뒤, 그 요구가 바뀌면 다시 봐야 할 곳을 모읍니다.', '보드에서는 요구를 누르고 "이 요구가 바뀌면"을 누릅니다. 이어진 상자, 부품, 데이터, 순서도, 시험만 밝게 남습니다.', '이렇게 하면 그림을 하나씩 열어 보며 찾지 않아도 됩니다.'],
      rows: [
       ['누가', '그리는 AI · 만드는 사람'],
       ['받는 것', '바뀐 요구'],
       ['하는 일', ['요구 상자를 고친다', '다시 볼 곳을 비춘다']],
       ['넘기는 것', '다시 볼 칸의 목록'],
       ['잘못되면', '선이 이어지지 않은 상자는 목록에 안 나온다. 먼저 선을 잇는다']
      ],
      src: {t: '바로 이어진 상자 → 그 상자에서 한 번 더(동기 층으로는 올라가지 않는다) → 같은 id의 객체 → 그 객체가 쓰고 읽는 데이터', at: '내용 파일 형식 · 바뀌면 다시 볼 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#요구--바뀐-상자-엔진-16'}}},
    {f: 'v_proc', id: 'pu_s1', t: 'bprocess', n: '내용 파일을 꺼낸다', sub: 'unpack → board-data.js', s: 'done', row: 2, col: 4,
     rep: {k: '꺼내기 · 하는 일', table: 'work',
      p: ['꺼내는 도구가 묶은 파일에서 보드 내용만 골라 내용 파일로 되돌립니다.', '손으로 잘라 내면 괄호 하나만 빠져도 보드가 안 열립니다. 도구는 내용이 든 부분을 찾아 그대로 옮깁니다.'],
      rows: [
       ['누가', '꺼내는 도구(unpack)'],
       ['받는 것', '묶은 한 파일'],
       ['하는 일', '내용이 든 부분을 찾아 옮긴다'],
       ['넘기는 것', ['내용 파일(board-data.js)', '머리 주석이 있으면 head.html']],
       ['잘못되면', '내용을 못 찾으면 "archi-board로 묶은 파일이 아니다"라고 알리고 멈춘다']
      ],
      src: {t: '묶은 보드(board.single.html · claude.ai 아티팩트에서 받은 HTML)에서 데이터만 꺼낸다 — 새 엔진으로 다시 묶거나 데이터를 고칠 때.', at: '꺼내는 도구 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/unpack.mjs'}}},

    {f: 'v_proc', id: 'pm_s1', t: 'bprocess', n: '자리를 정하고 틀 복사', sub: 'docs/board/ 에 두 파일', s: 'done', row: 3, col: 0,
     rep: {k: '만들기 · 하는 일', table: 'work',
      p: ['보드를 둘 폴더를 정하고 빈 틀을 복사합니다. 따로 말이 없으면 docs/board/ 폴더를 씁니다.', '보드는 파일 두 개입니다. 틀(index.html)은 고치지 않고, 내용(board-data.js)만 채웁니다. 이렇게 나눠야 내용을 고치다가 화면을 망가뜨리지 않습니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '플러그인에 든 빈 틀'],
       ['하는 일', '폴더를 정해 알리고 틀을 복사한다'],
       ['넘기는 것', '제목만 바꾼 index.html'],
       ['잘못되면', '다른 자리를 말하면 그 자리를 쓴다']
      ],
      src: {t: '자리를 정한다. 사용자가 말하지 않았으면 프로젝트의 docs/board/를 쓴다고 알리고 진행한다.', at: '보드 그리는 절차서 · 새로 만들 때 1번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'v_proc', id: 'pm_no1', t: 'course', n: '금지 · 엔진 파일 고치기', sub: '공용 주소에서만', row: 3, col: 1,
     rep: {k: '만들기 · 하지 말 것', table: 'ban',
      p: ['그려 주는 엔진을 내 프로젝트에 복사해 고치면 안 됩니다.', '복사한 엔진은 그때 멈춘 사본입니다. 그림을 그려 주는 엔진에 새 기능이 나와도 그 보드만 옛 모습으로 남습니다.'],
      rows: [
       ['무엇을', '엔진 파일(board.js · board.css)을 프로젝트에 복사해 고치는 일'],
       ['왜', '보드가 공용 주소의 새 엔진을 받지 못한다'],
       ['어기면', '그 보드만 저절로 좋아지지 않는다. 필요한 기능은 저장소에 이슈로 남긴다']
      ],
      src: {t: '엔진 파일(board.js · board.css)을 프로젝트에 복사해 고치지 않는다 — 고치면 자동 업데이트가 끊긴다.', at: '코드 읽는 법 · 하지 않는 것', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md#하지-않는-것'}}},
    {f: 'v_proc', id: 'pe_s1', t: 'bprocess', n: '바뀐 칸만 다시 읽는다', sub: '바뀜 표시를 단다', s: 'done', row: 3, col: 2,
     rep: {k: '고치기 · 하는 일', table: 'work',
      p: ['바뀐 부품, 데이터, 순서만 코드에서 다시 읽고 그 칸을 고칩니다.', '고친 상자에는 날짜와 무엇이 바뀌었는지를 적습니다. 보드에 "바뀜" 표시가 붙어, 보는 사람이 달라진 곳을 바로 찾습니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '고칠 칸의 목록'],
       ['하는 일', ['그 부분의 코드를 다시 읽는다', '칸을 고치고 "바뀜"을 단다', '지난번 "바뀜"은 지우거나 새 날짜로 바꾼다']],
       ['넘기는 것', '고친 내용 파일']
      ],
      src: {t: '고친 상자에는 ch: \'날짜 · 무엇이 바뀜\'을 단다 — 보드에 \'바뀜\' 표시가 붙어 사람이 바뀐 곳을 찾지 않아도 된다.', at: '보드 그리는 절차서 · 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#고칠-때'}}},
    {f: 'v_proc', id: 'pu_s2', t: 'bprocess', n: '내용 파일을 고친다', sub: '엔진은 그대로', s: 'done', row: 3, col: 4,
     rep: {k: '꺼내기 · 하는 일', table: 'work',
      p: ['꺼낸 내용 파일에서 바꿀 칸만 고칩니다.', '엔진 부분은 손대지 않습니다. 다시 묶을 때 도구가 지금의 엔진을 새로 넣어 주기 때문입니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '꺼낸 내용 파일'],
       ['하는 일', '바뀐 칸만 고친다. 새 엔진으로만 바꿀 때는 고치지 않는다'],
       ['넘기는 것', '고친 내용 파일']
      ],
      src: {t: '이미 묶은 보드만 있을 때(아티팩트를 read로 받은 HTML 등) 새 엔진으로 바꾸거나 데이터를 고치려면 먼저 꺼낸다', at: '보드 그리는 절차서 · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#인터넷-없이--claudeai-아티팩트로-올릴-때'}}},

    {f: 'v_proc', id: 'pm_s2', t: 'bprocess', n: '앞면부터 쓰고 뒷면', sub: '한 장 · 차례 → 객체', s: 'done', row: 4, col: 0,
     rep: {k: '만들기 · 하는 일', table: 'work',
      p: ['내용을 적는 차례입니다. 처음 보는 사람이 볼 앞면을 먼저 쓰고, 만드는 사람이 볼 뒷면을 그다음에 씁니다.', '뒷면부터 쓰면 부품 이름이 앞면까지 올라와 어려운 말이 됩니다. 앞면을 먼저 쓰면 사람 말로 된 큰 그림이 먼저 섭니다.', '앞면의 상자는 뒷면의 자세한 칸으로 이어 둡니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '코드와 문서에서 읽은 것'],
       ['하는 일', ['한 장 그림 · 차례 그림', '부품을 모은 객체 지도 · 데이터 지도', '순서도 두셋']],
       ['넘기는 것', '내용 파일'],
       ['잘못되면', '찾지 못한 칸은 비워 둔다']
      ],
      src: {t: '보드를 새로 만들거나 크게 고칠 때는 이 앞면부터 만든다. 객체 지도 · 데이터 지도는 그 뒤다.', at: '앞면 만드는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md'}}},
    {f: 'v_proc', id: 'pm_no2', t: 'course', n: '금지 · 코드에 없는 것', sub: '모르면 "아직"', row: 4, col: 1,
     rep: {k: '만들기 · 하지 말 것', table: 'ban',
      p: ['코드에서 확인하지 못한 것을 있는 것처럼 그리면 안 됩니다.', '지어낸 부품이 하나만 섞여도 나머지 그림까지 믿을 수 없게 됩니다. 아직 없는 기능은 "없음"이나 "후보"로 표시하고 이름 끝에 [제안]을 붙입니다.'],
      rows: [
       ['무엇을', '추측으로 칸을 채우는 일'],
       ['왜', '보드를 보고 코드를 고치는 사람이 없는 것을 찾게 된다'],
       ['어기면', '보드를 믿을 수 없다. 모르면 빈칸이나 "아직"으로 둔다']
      ],
      src: {t: '보드는 코드에 있는 것만 그린다. 아직 없는 것은 상태 todo(없음) · cand(후보)로 두고 이름 끝에 [제안]을 붙인다.', at: '코드 읽는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md'}}},
    {f: 'v_proc', id: 'pe_q2', t: 'assessment', n: '기능이 바뀌었나?', sub: '판단', row: 4, col: 2,
     rep: {k: '고치기 · 갈림길', table: 'branch',
      p: ['쓰는 사람에게 보이는 기능이 달라졌는지 묻습니다.', '안쪽 코드만 정리했다면 앞면은 그대로 맞습니다. 하지만 할 수 있는 일이나 차례가 달라졌다면 앞면 그림도 틀린 그림이 됩니다.'],
      rows: [
       ['예이면', '앞면도 같이 고친다'],
       ['아니면', '바로 점검으로 간다'],
       ['어떻게 아나', '쓰는 사람이 하는 일이나 차례가 달라졌는지 본다']
      ],
      src: {t: '기능이 바뀌면 앞면(한 장 · 차례)도 같이 고친다 — 뒷면만 고치면 처음 보는 사람이 옛 그림을 본다.', at: '보드 그리는 절차서 · 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#고칠-때'}}},
    {f: 'v_proc', id: 'pe_y2', t: 'bprocess', n: '앞면도 같이 고친다', sub: '예 → 옛 그림 없게', s: 'done', row: 4, col: 3,
     rep: {k: '고치기 · 하는 일', table: 'work',
      p: ['한 장 그림과 차례 그림에서 달라진 기능을 고칩니다.', '뒷면만 고치면 만드는 사람은 맞는 그림을, 처음 보는 사람은 옛 그림을 봅니다. 같은 보드가 두 말을 하지 않게 함께 고칩니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '달라진 기능'],
       ['하는 일', '앞면 상자의 이름 · 한 줄 · 차례를 고친다'],
       ['넘기는 것', '뒷면과 맞는 앞면'],
       ['잘못되면', '이름이 길거나 코드 말이면 점검이 경고한다']
      ],
      src: {t: '뒷면만 고치면 처음 보는 사람이 옛 그림을 본다.', at: '보드 그리는 절차서 · 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#고칠-때'}}},

    {f: 'v_proc', id: 'pm_q2', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 0,
     rep: {k: '만들기 · 갈림길', dia: 'act_create', table: 'branch',
      p: ['틀린 곳 찾는 도구를 돌려 잘못이 남아 있는지 봅니다.', '잘못이 있는 보드는 선이 끊기거나 칸이 비어 보입니다. 그래서 잘못이 0개가 되어야 사람에게 보여 줍니다.'],
      rows: [
       ['예이면', '칸을 고치고 다시 점검한다'],
       ['아니면', '열어 보고 5초 시험으로 간다'],
       ['어떻게 아나', '틀린 곳 찾는 도구 마지막 줄의 "잘못 0"을 본다. 잘못이 있으면 줄마다 하나씩 나온다']
      ],
      src: {t: '잘못이 있으면 줄마다 하나씩 쓰고 1로 끝난다.', at: '틀린 곳 찾는 도구 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/check.mjs'}}},
    {f: 'v_proc', id: 'pm_n2', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 1,
     rep: {k: '만들기 · 하는 일', table: 'work',
      p: ['틀린 곳 찾는 도구가 알려 준 칸을 고치고 같은 점검을 다시 돌립니다.', '알림에는 어느 상자의 무엇이 틀렸는지가 적혀 있어서, 보드 전체를 다시 볼 필요가 없습니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '잘못 목록'],
       ['하는 일', '적힌 칸만 고친다'],
       ['넘기는 것', '고친 내용 파일'],
       ['잘못되면', '고치다 새 잘못이 생기면 다음 점검에서 또 나온다. 0개가 될 때까지 되풀이한다']
      ],
      src: {t: 'if (!fid.has(x.f)) err(`상자 ${x.id}: 없는 창 ${x.f}`);', at: '틀린 곳 찾는 도구 · 잘못 하나를 적는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/check.mjs'}}},
    {f: 'v_proc', id: 'pe_q3', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 2,
     rep: {k: '고치기 · 갈림길', table: 'branch',
      p: ['고친 뒤에도 만들 때와 같은 점검을 다시 돌립니다.', '칸 하나를 지우면 그 칸을 가리키던 선이 끊깁니다. 작은 고침도 다른 곳을 깨뜨릴 수 있어서 점검을 건너뛰지 않습니다.'],
      rows: [
       ['예이면', '칸을 고치고 다시 점검한다'],
       ['아니면', '바뀐 곳을 사람에게 알린다'],
       ['어떻게 아나', '틀린 곳 찾는 도구 마지막 줄의 "잘못" 수를 본다']
      ],
      src: {t: 'if (!eid.has(a)) err(`관계 ${a} → ${b}: ${a}가 상자에 없다`);', at: '틀린 곳 찾는 도구 · 끊긴 선을 찾는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/check.mjs'}}},
    {f: 'v_proc', id: 'pe_n3', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 3,
     rep: {k: '고치기 · 하는 일', table: 'work',
      p: ['틀린 곳 찾는 도구가 짚은 칸을 고치고 다시 돌립니다.', '고칠 때 많이 나오는 잘못은 지운 상자를 아직 가리키는 선이나 순서도입니다. 가리키는 쪽도 함께 지우거나 새 상자로 바꿉니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '잘못 목록'],
       ['하는 일', '짚은 칸과 그것을 가리키던 칸을 고친다'],
       ['넘기는 것', '잘못 0개인 내용 파일'],
       ['잘못되면', '0개가 될 때까지 되풀이한다']
      ],
      src: {t: 'check.mjs가 없는 id · 잘못된 종류 · 숫자 범위 · 근거 빠짐을 브라우저 없이 찾는다.', at: 'README · 어떻게 동작하나 3번', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_proc', id: 'pu_q', t: 'assessment', n: '점검에 잘못이 있나?', sub: '판단', row: 5, col: 4,
     rep: {k: '꺼내기 · 갈림길', table: 'branch',
      p: ['묶기 전에 같은 점검을 돌립니다.', '묶고 나면 파일 하나에 다 들어가서 잘못을 찾기가 더 어렵습니다. 그래서 묶기 전에 잘못을 0개로 만듭니다.'],
      rows: [
       ['예이면', '칸을 고치고 다시 점검한다'],
       ['아니면', '다시 묶어 같은 주소로 올린다'],
       ['어떻게 아나', '틀린 곳 찾는 도구 마지막 줄의 "잘못" 수를 본다']
      ],
      src: {t: '→ 고치고 → check.mjs → inline.mjs <자리>', at: '보드 그리는 절차서 · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#인터넷-없이--claudeai-아티팩트로-올릴-때'}}},
    {f: 'v_proc', id: 'pu_n', t: 'bprocess', n: '칸을 고치고 다시 점검', sub: '예 →', s: 'done', row: 5, col: 5,
     rep: {k: '꺼내기 · 하는 일', table: 'work',
      p: ['틀린 곳 찾는 도구가 짚은 칸을 고치고 다시 점검합니다.', '오래전에 묶은 보드라면 지금은 점검하는 규칙이 더 많을 수 있습니다. 그때는 예전에 없던 경고가 나옵니다. 경고는 막지 않으니 사람에게 알립니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '잘못 목록'],
       ['하는 일', '짚은 칸을 고친다'],
       ['넘기는 것', '잘못 0개인 내용 파일'],
       ['잘못되면', '0개가 될 때까지 되풀이한다']
      ],
      src: {t: '경고(빈 설명 등)는 끝을 막지 않는다.', at: '틀린 곳 찾는 도구 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/check.mjs'}}},

    {f: 'v_proc', id: 'pm_end', t: 'bevent', n: '열어 보고 5초 시험', sub: '끝 · 통과는 사람이 정한다', s: 'done', row: 6, col: 0,
     rep: {k: '만들기 · 끝', table: 'work',
      p: ['보드를 브라우저로 열고, 처음 보는 사람 한 명에게 5초만 보여 준 뒤 화면을 가립니다.', '그리고 "이게 무엇이고, 누구를 돕나요?", "쓰는 사람은 어떤 차례로 쓰나요?" 두 가지를 묻습니다. 둘 다 자기 말로 답하면 통과입니다.', 'AI가 대신 통과를 정하지 않습니다. 이 보드로 사람에게 해 본 기록은 아직 없습니다.'],
      rows: [
       ['누가 묻나', '만드는 사람이 처음 보는 사람 한 명에게'],
       ['묻는 것', ['이게 무엇이고, 누구를 돕나요?', '쓰는 사람은 어떤 차례로 쓰나요?']],
       ['통과', '둘 다 자기 말로 답한다'],
       ['막히면', '그 질문에 답하는 상자부터 고친다'],
       ['지금', '아직 해 본 기록이 없다']
      ],
      src: {t: '둘 다 자기 말로 답하면 통과다.', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}}},
    {f: 'v_proc', id: 'pe_end', t: 'bevent', n: '바뀐 곳을 알린다', sub: '끝 · 경고도 함께', s: 'done', row: 6, col: 2,
     rep: {k: '고치기 · 끝', table: 'work',
      p: ['무엇을 왜 고쳤는지 사람에게 알리고 끝냅니다.', '상태를 "아직"에서 "있음"으로 바꿨다면 어느 파일이나 커밋을 보고 바꿨는지도 말합니다. 그래야 사람이 다시 확인할 수 있습니다.', '잘못은 0개여도 경고는 남을 수 있습니다. 경고도 숨기지 않고 함께 알립니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '고친 칸과 점검 결과'],
       ['하는 일', '바뀐 곳 · 까닭 · 남은 경고를 말한다'],
       ['넘기는 것', '사람이 확인할 목록'],
       ['잘못되면', '근거를 못 대는 상태는 바꾸지 않는다']
      ],
      src: {t: '상태를 바꿀 때는 근거(파일 · 커밋)를 대화에서 말해 준다.', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_proc', id: 'pu_end', t: 'bevent', n: '다시 묶어 같은 주소로', sub: '끝 · 저절로 안 바뀜', s: 'done', row: 6, col: 4,
     rep: {k: '꺼내기 · 끝', table: 'work',
      p: ['고친 내용과 지금의 엔진을 다시 한 파일로 묶어, 전에 쓰던 주소에 올립니다.', '묶은 파일은 엔진이 안에 들어 있어서 저절로 바뀌지 않습니다. 엔진이 새로 나오면 같은 명령으로 다시 묶습니다.'],
      rows: [
       ['누가', '그리는 AI · 만드는 사람'],
       ['받는 것', '점검을 통과한 내용 파일'],
       ['하는 일', '묶는 도구를 돌리고 같은 주소에 올린다'],
       ['넘기는 것', '새 엔진이 든 한 파일'],
       ['잘못되면', '저절로 바뀌지 않는다는 것을 사람에게 한 줄로 알린다']
      ],
      src: {t: '이 파일은 자동 업데이트가 안 된다 — 엔진이 새로 나오면 같은 명령으로 다시 묶는다.', at: '보드 그리는 절차서 · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#인터넷-없이--claudeai-아티팩트로-올릴-때'}}},
    {f: 'v_proc', id: 'pu_no', t: 'course', n: '금지 · 새 주소로 올리기', sub: '메모가 끊긴다', row: 6, col: 5,
     rep: {k: '꺼내기 · 하지 말 것', table: 'ban',
      p: ['claude.ai에 다시 올릴 때 새 주소를 만들면 안 됩니다.', '보드의 카드에 적어 둔 메모는 올린 주소에 붙어 있습니다. 새 주소로 올리면 그 메모가 따라오지 않습니다.'],
      rows: [
       ['무엇을', '고친 보드를 새 주소로 올리는 일'],
       ['왜', '메모는 전에 올린 주소에 붙어 있다'],
       ['어기면', '적어 둔 메모가 새 보드에는 안 나온다. 같은 주소로 올린다']
      ],
      src: {t: '아티팩트에 다시 올릴 때는 같은 주소로 올린다(메모 db 같은 기능이 이어진다).', at: '보드 그리는 절차서 · 다른 도구와 주고받기', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#다른-도구와-주고받기'}}},

    // =========================================================================
    // 동적 그림 3: v_usecase (유즈케이스 — 누가 무엇을, 아래에 순서도 둘)
    // =========================================================================
    {f: 'v_usecase', id: 'vu_first', t: 'bactor', n: '처음 보는 사람', sub: '사용자 · 기획자', d: '코드를 몰라도 무엇이고 누구를 돕는지 알고 싶다.', s: 'done', row: 1, col: 0, see: 'ba_viewer'},
    {f: 'v_usecase', id: 'vu_eval', t: 'bactor', n: '평가자', sub: '발표 · 과목 평가', d: '요구한 항목이 어디에 답해져 있는지 맞춰 보고 싶다.', s: 'done', row: 1, col: 1, see: 'ba_viewer',
     rep: {k: '사람 · 액터', of: 'vu_eval', dia: 'uc_all',
      p: ['발표나 과제를 평가하는 사람입니다. 요구한 항목마다 답이 어디에 있는지 하나씩 맞춰 봅니다.', '항목을 하나씩 찾아 헤매면 있는 것도 빠진 것으로 보입니다. 그래서 과목 요구와 답하는 칸을 나란히 놓은 대응표를 따로 두었습니다.', '답이 모자란 항목은 "일부"나 "아직"으로 드러나 있어 숨은 빈칸을 찾지 않아도 됩니다.'],
      rows: [
       ['먼저 누를 곳', '위 띠의 "과목 요구" 단추']
      ],
      src: {t: '평가자가 과목에서 낸 계획서 항목과 보드를 하나씩 맞춰 볼 수 있게 하려고 둔다.', at: '이 보드의 내용 파일 · 대응표 창을 둔 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_usecase', id: 'vu_new', t: 'bactor', n: '새 팀원', sub: '이어받아 고칠 사람', d: '어디서부터 읽고 무엇을 하지 말아야 하는지 알고 싶다.', s: 'done', row: 1, col: 2, see: 'ba_builder',
     rep: {k: '사람 · 액터', of: 'vu_new',
      p: ['프로젝트를 이어받아 고칠 사람입니다. 코드는 읽을 수 있지만 아직 어디에 무엇이 있는지 모릅니다.', '파일부터 열면 전체를 보기까지 오래 걸립니다. 그래서 앞면에서 큰 흐름을 보고, 순서도에서 하면 안 되는 일을 익힌 다음, 객체 지도에서 파일 자리로 내려갑니다.'],
      rows: [
       ['보는 차례', ['앞면 한 장 그림', '흐름 따라가기', '만들기 · 고치기 순서도의 "금지" 칸', '객체 지도의 파일 자리']]
      ],
      src: {t: '부품 하나를 카드 하나로. 맡은 일, 안에서 도는 순서, 받는 입구, 실패할 때, 꼭 지킬 약속, 고칠 때 볼 파일', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_usecase', id: 'vu_maker', t: 'bactor', n: '만드는 사람', sub: '개발하는 사람 · 그리는 AI', d: '말 한마디로 보드를 만들고, 코드가 바뀌면 그 칸만 고치고 싶다.', s: 'done', row: 1, col: 3, see: 'ba_builder'},
    {f: 'v_usecase', id: 'vu_w1', t: 'bservice', n: '5초 안에 무엇인지 안다', s: 'done', row: 2, col: 0,
     rep: {k: '하고 싶은 일 · 유스케이스', of: 'uc_first', dia: 'act_follow',
      p: ['처음 보는 사람이 링크를 열고 이것이 무엇이고 누구를 돕는지 바로 아는 일입니다.', '설명을 듣지 않고도 알아야 해서, 보드를 열면 앞면 한 장 그림이 화면에 맞춰 먼저 뜹니다.', '정말 5초 안에 아는지 사람에게 해 본 기록은 아직 없습니다.'],
      src: {t: '처음 보는 사람 한 명에게 보드를 열어 주고 5초 뒤 화면을 가린 다음 묻는다.', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}}},
    {f: 'v_usecase', id: 'vu_w2', t: 'bservice', n: '요구와 근거를 맞춰 본다', s: 'done', row: 2, col: 1,
     rep: {k: '하고 싶은 일 · 유스케이스', of: 'uc_eval', dia: 'act_impact',
      p: ['평가자가 요구 하나를 누르고, 그 요구에 답한 칸이 어디인지 맞춰 보는 일입니다.', '요구 상자를 누르면 다 됐는지 판정하는 한 문장과, 그것을 채운 칸이 나옵니다. "이 요구가 바뀌면"을 누르면 다시 볼 칸만 밝게 남습니다.'],
      src: {t: '요구를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 상자 · 객체 · 데이터 · 순서도 · 시험이 함께 밝게 남는다.', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_usecase', id: 'vu_w3', t: 'bservice', n: '길을 따라가며 익힌다', s: 'done', row: 2, col: 2,
     rep: {k: '하고 싶은 일 · 유스케이스', of: 'uc_explore', dia: 'seq_follow',
      p: ['새 팀원이 창을 차례로 따라가며 구조를 익히는 일입니다.', '혼자 헤매지 않게 따라가기가 창을 하나씩 비추고, 순서도는 한 칸씩 눌러 누가 누구에게 무엇을 보내는지 보여 줍니다.', '더 깊이 알고 싶으면 만드는 사람 쪽으로 바꿔 부품 카드와 파일 자리까지 내려갑니다.'],
      src: {t: '사람과 부품 사이를 오가는 차례. 한 칸씩 따라가며, 객체 지도 위에서 같은 흐름을 점으로 볼 수 있다', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_usecase', id: 'vu_w4', t: 'bservice', n: '말 한마디로 만들고 고친다', s: 'done', row: 2, col: 3,
     rep: {k: '하고 싶은 일 · 유스케이스', of: 'uc_create', dia: 'act_create',
      p: ['만드는 사람이 말 한마디로 보드를 받고, 코드가 바뀌면 그 칸만 고쳐 쓰는 일입니다.', '손으로 그리면 한 번은 그려도 계속 고치지는 못합니다. 그래서 읽고 적고 점검하는 일을 AI와 틀린 곳 찾는 도구가 맡습니다.'],
      src: {t: '구조를 설명하는 문서를 따로 쓰지 않아도, "이 프로젝트 아키텍처 보드 만들어줘" 한마디로 브라우저에서 끌고 확대하며 볼 수 있는 지도가 생긴다.', at: 'README 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md'}}},
    {f: 'v_usecase', id: 'vu_o1', t: 'aiface', n: '앞면 한 장 그림', sub: '흐름 · 구성과 위치', s: 'done', row: 5, col: 0, see: 'v_arch',
     rep: {k: '화면 · 여는 칸', table: 'screen',
      p: ['보드를 열면 맨 먼저 나오는 창입니다. 지키는 것, 쓰는 사람, 보는 화면, 만드는 차례, 받쳐 주는 것을 위에서 아래로 놓았습니다.', '한 장에 다 담되 상자는 25개 안쪽으로 두어, 처음 보는 사람이 한눈에 훑을 수 있게 했습니다.'],
      rows: [
       ['보이는 것', ['띠 다섯 줄', '띠마다 상자 네 개 안팎', '상자 사이의 선']],
       ['누르면 되는 것', ['상자를 누르면 이어진 것만 밝게 남고 설명이 나온다', '위 띠에서 다른 창으로 간다']],
       ['어느 파일', ['docs/board/board-data.js — v_arch 창']]
      ],
      src: {t: '한 장에 상자 25개 안쪽(30개가 넘으면 점검이 경고한다). 넘치면 그림을 둘로 나눈다.', at: '앞면 만드는 법 · 그림 둘이 기본이다', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#2-그림-둘이-기본이다'}}},
    {f: 'v_usecase', id: 'vu_o2', t: 'aiface', n: '과목 요구 대응표', sub: '판단 차트 · 근거', s: 'done', row: 5, col: 1, see: 'v_course_plan',
     rep: {k: '화면 · 여는 칸', table: 'screen',
      p: ['왼쪽에 과목이 요구한 항목, 오른쪽에 그 항목에 답하는 보드 칸을 나란히 놓은 창입니다.', '프로젝트 관리 계획서와 요구사항 분석서, 두 문서의 항목 차례를 그대로 따랐습니다. 다 답하지 못한 줄에는 "일부"나 "아직"이 붙어 있습니다.'],
      rows: [
       ['보이는 것', ['항목마다 한 줄', '요구 → 답하는 칸의 화살표', '일부 · 아직 표']],
       ['누르면 되는 것', ['요구를 누르면 채운 칸과 판정하는 문장', '"이 요구가 바뀌면"을 누르면 다시 볼 칸', '답하는 칸을 누르면 그 그림으로 가는 단추']],
       ['어느 파일', ['docs/board/board-data.js — v_course_plan · v_course_req 창']]
      ],
      src: {t: '요구 상자의 no가 \'계획서 2.2 · 2.4\' · \'계획서 5.1 ~ 5.3\' · \'분석서 4\' 꼴이면 대응표로 읽는다', at: '계획서 뽑기 · 과목 요구 대응표', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#과목-요구-대응표가-있으면'}}},
    {f: 'v_usecase', id: 'vu_o3', t: 'aiface', n: '흐름 따라가기 · 절차', sub: '객체 지도로 이어진다', s: 'done', row: 5, col: 2, see: 'v_proc',
     rep: {k: '화면 · 여는 칸', dia: 'st_follow', table: 'screen',
      p: ['새 팀원이 여는 두 가지입니다. 흐름 따라가기는 창을 차례로 비추고, 절차 창은 만들기 · 고치기 · 꺼내기를 순서도로 보여 줍니다.', '글로 된 규칙만 주면 언제 무엇을 하면 안 되는지 놓치기 쉽습니다. 순서도에는 갈림길과 금지 칸이 그 자리에 붙어 있습니다.'],
      rows: [
       ['보이는 것', ['세 줄기 순서도', '"?"로 끝나는 갈림길', '"금지"로 시작하는 칸']],
       ['누르면 되는 것', ['갈림길을 누르면 예 · 아니오일 때 가는 곳', '흐름 따라가기의 다음 · 이전']],
       ['어느 파일', ['docs/board/board-data.js — v_proc 창 · tour']]
      ],
      src: {t: '큰 그림에서 세부로 안내하는 "흐름 따라가기" 차례', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_usecase', id: 'vu_o4', t: 'aiface', n: '절차서와 틀린 곳 찾는 도구', sub: '만들기 · 고치기 절차', s: 'done', row: 5, col: 3, see: 'ac_skill'},

    // =========================================================================
    // 정적 그림: v_place (구성과 위치 — 묶음 상자 · 범례)
    // =========================================================================
    {f: 'v_place', id: 'ps_user', t: 'bactor', n: '쓰는 사람', sub: '보드를 만들고 본다', s: 'done', row: 1, col: 0, see: 'ba_builder'},
    {f: 'v_place', id: 'ps_mac', t: 'node', n: '내 컴퓨터 · 쓰는 사람', d: '쓰는 사람이 손대는 곳', s: 'done', row: 3, col: 0, span: 4, kids: ['ps_plugin', 'ps_proj', 'ps_browser'], chain: false,
     rep: {k: '놓인 자리', table: 'place',
      p: ['보드를 만들고 보는 사람의 컴퓨터입니다. 쓰는 사람이 손대는 것은 모두 여기에 있습니다.', 'AI가 보드를 쓰는 곳도, 보드 파일이 남는 곳도, 보드를 여는 브라우저도 이 컴퓨터입니다. 이 도구가 따로 두는 서버는 없습니다.'],
      rows: [
       ['무엇이 있나', ['Claude Code 플러그인', '프로젝트의 보드 폴더', '브라우저']],
       ['누가 고치나', '쓰는 사람'],
       ['어떻게 닿나', '내 컴퓨터에서 바로 연다. 엔진을 받을 때만 공용 주소에 닿는다']
      ],
      src: {t: 'docs/board/index.html을 브라우저로 열면 된다(엔진을 받으려면 인터넷이 필요하다).', at: 'README · 설치', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#설치--claude-code에서-두-줄'}}},
    {f: 'v_place', id: 'ps_plugin', t: 'acomp', n: 'Claude Code 플러그인', sub: '스킬 · 훅 · 점검 명령', d: '설치하면 스킬과 "보드도 다시 보라" 훅이 함께 켜진다.', s: 'done', see: 'ac_skill',
     rep: {k: '놓인 자리', table: 'place',
      p: ['Claude Code에 설치하는 꾸러미입니다. 절차서, 틀린 곳 찾는 도구, 코드를 고치면 알려 주는 훅이 함께 들어 있습니다.', '따로따로 받으면 절차서는 새것인데 틀린 곳 찾는 도구는 옛것인 일이 생깁니다. 그래서 한 꾸러미로 묶어 두 줄로 설치합니다.'],
      rows: [
       ['무엇이 있나', ['보드 그리는 절차서', '점검 · 묶기 · 꺼내기 도구', '훅(hooks/hooks.json)']],
       ['누가 고치나', '관리자가 고치고, 쓰는 사람은 받기만 한다'],
       ['어떻게 닿나', '/plugin marketplace add · /plugin install 두 줄']
      ],
      src: {t: '플러그인을 설치하면 Claude Code 훅(hooks/hooks.json)이 함께 켜져', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_place', id: 'ps_proj', t: 'dobject', n: '프로젝트의 보드 폴더', sub: 'docs/board/ · 틀과 내용 두 파일', d: '틀(index.html)과 내용(board-data.js). 엔진은 여기 없다.', s: 'done', see: 'do_bdata',
     rep: {k: '놓인 자리', table: 'place',
      p: ['내 프로젝트 안에 생기는 폴더입니다. 파일은 둘뿐입니다.', '엔진까지 여기에 두면 보드마다 엔진을 따로 고쳐야 합니다. 그래서 엔진은 두지 않고, 틀이 공용 주소를 가리키게 했습니다.', '프로젝트와 같은 폴더에 있으니 코드와 함께 저장소에 남길 수 있습니다.'],
      rows: [
       ['무엇이 있나', ['index.html — 틀 (고치지 않는다)', 'board-data.js — 내용']],
       ['누가 고치나', '그리는 AI가 내용만 고친다'],
       ['어떻게 닿나', 'index.html을 브라우저로 연다']
      ],
      src: {t: 'index.html 틀 (고치지 않는다)', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_place', id: 'ps_browser', t: 'aiface', n: '브라우저의 보드 화면', sub: '보기 기억은 이 브라우저에만', s: 'done', see: 'ac_canvas'},
    {f: 'v_place', id: 'ps_admin', t: 'brole', n: '관리자', sub: '엔진 · 스킬을 고친다', s: 'done', row: 4, col: 3, see: 'node_cdn',
     rep: {k: '놓인 자리 · 맡은 사람', of: 'ps_admin',
      p: ['공개 저장소의 엔진과 절차서를 고치는 사람입니다. 쓰는 사람의 컴퓨터에는 손대지 않습니다.', '쓰는 사람마다 엔진을 고치면 같은 보드가 서로 다르게 보입니다. 그래서 고치는 곳을 저장소 하나로 모았습니다.', '고친 것은 점검이 초록이어야 main에 병합되고, main에 들어가야 공개 주소에 나갑니다.'],
      rows: [
       ['고치는 자리', ['엔진 원본', '절차서 원본', '자동 점검']],
       ['손대지 않는 자리', ['쓰는 사람의 프로젝트', 'claude.ai에 올린 보드']]
      ],
      src: {t: 'engine/v1/board.js · board.css 그리는 엔진 (GitHub Pages로 나간다. 다른 사람의 보드가 불러 쓴다)', at: 'README · 구조', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#구조'}}},
    {f: 'v_place', id: 'ps_repo', t: 'node', n: '공개 저장소 · 관리자 전용', d: 'GitHub · 관리자만 고친다', s: 'done', row: 5, col: 0, span: 4, kids: ['ps_skillsrc', 'ps_enginesrc', 'ps_ci', 'ps_ab'], chain: false,
     rep: {k: '놓인 자리', table: 'place',
      p: ['엔진과 절차서의 원본이 사는 GitHub 저장소입니다. 누구나 볼 수 있고, 고쳐 넣는 것은 관리자만 합니다.', '원본이 한 곳에 있어야 무엇이 맞는 판인지 헷갈리지 않습니다. 여기서 바뀐 것이 쓰는 사람의 보드와 플러그인으로 퍼집니다.', '공개된 곳이라 사람 이름이나 비밀번호는 넣지 않습니다.'],
      rows: [
       ['무엇이 있나', ['스킬 원본 · 엔진 원본', '자동 점검 설정', '보조 도구의 코드']],
       ['누가 고치나', '관리자만. 점검이 초록이어야 main에 병합된다'],
       ['어떻게 닿나', 'github.com/gamercross/archi-board']
      ],
      src: {t: 'version을 일부러 비워 두었다. 그래서 이 저장소에 푸시할 때마다 새 버전으로 친다.', at: 'README · 업데이트가 저절로 되는 두 곳', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#업데이트가-저절로-되는-두-곳'}}},
    {f: 'v_place', id: 'ps_skillsrc', t: 'artifact', n: '스킬 원본', sub: 'skills/archi-board/', s: 'done', see: 'ac_skill',
     rep: {k: '놓인 자리', table: 'place',
      p: ['AI가 따르는 글과 도구의 원본입니다. 플러그인으로 설치하면 이것이 내 컴퓨터로 옵니다.', 'AI가 하는 일을 바꾸고 싶으면 프로그램이 아니라 이 글을 고칩니다.'],
      rows: [
       ['무엇이 있나', ['SKILL.md — 절차', 'references/ — 앞면 만드는 법 · 코드 읽는 법 · 내용 파일 형식 · 계획서 뽑기', 'scripts/ — 점검 · 묶기 · 꺼내기 · 내보내기', 'assets/ — 빈 틀']],
       ['누가 고치나', '관리자'],
       ['어떻게 닿나', '저장소의 skills/archi-board/ 폴더. 쓰는 사람은 플러그인으로 받는다']
      ],
      src: {t: 'skills/archi-board/SKILL.md Claude가 따르는 절차', at: 'README · 구조', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#구조'}}},
    {f: 'v_place', id: 'ps_enginesrc', t: 'artifact', n: '엔진 원본', sub: 'engine/v1/', s: 'done', see: 'ac_engine',
     rep: {k: '놓인 자리', table: 'place',
      p: ['화면을 그리는 프로그램의 원본입니다. 그리는 코드(board.js)와 생김새(board.css)로 되어 있습니다.', '폴더 이름의 v1은 내용 파일의 형식 번호와 짝입니다. 형식이 같은 동안에는 이 폴더 안에서 좋아집니다.'],
      rows: [
       ['무엇이 있나', ['board.js — 그리는 코드', 'board.css — 색 · 글자 · 모양']],
       ['누가 고치나', '관리자. 쓰고 있는 칸의 뜻은 바꾸지 않는다'],
       ['어떻게 닿나', '저장소의 engine/v1/ 폴더. 보드는 공용 주소로 받는다']
      ],
      src: {t: '형식은 format: 1. 엔진 주소의 v1과 짝이다.', at: '보드 그리는 절차서 · 지키는 것', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#지키는-것'}}},
    {f: 'v_place', id: 'ps_ci', t: 'artifact', n: '자동 점검', sub: '올릴 때마다 보드 둘을 점검', s: 'done', see: 'node_cdn',
     rep: {k: '놓인 자리', table: 'place',
      p: ['저장소에 올릴 때마다 GitHub에서 저절로 도는 점검입니다.', '엔진 하나가 깨지면 그 엔진을 받는 보드가 모두 깨집니다. 그래서 점검이 초록이어야 main에 병합되고, main에 들어가야 공개 주소에 나갑니다.'],
      rows: [
       ['점검하는 것', ['엔진의 문법', '보드 둘(아키보드 · 메모 앱)', '공개 화면이 원본과 같은지', '묶기 · 꺼내기와 내보내기 · 가져오기 왕복', '계획서 견본이 지금 보드와 같은지']],
       ['언제', '올릴 때와 병합을 부탁할 때마다'],
       ['누가 고치나', '관리자'],
       ['어떻게 닿나', '.github/workflows/check.yml']
      ],
      src: {t: 'name: 쇼케이스 한 파일(index.html)이 원본과 같은지', at: '자동 점검 설정', href: 'https://github.com/gamercross/archi-board/blob/main/.github/workflows/check.yml'}}},
    {f: 'v_place', id: 'ps_ab', t: 'artifact', n: '보조 도구 내려받기', sub: '코드는 rust/ 에 · 배포본은 아직', s: 'todo',
     rep: {k: '놓인 자리 · 아직', table: 'place',
      p: ['보드를 빠르게 읽고 코드와 어긋난 곳을 찾는 보조 도구(이름은 ab)입니다. 코드는 저장소의 rust/ 폴더에 있습니다.', '내려받아 바로 쓰는 파일은 아직 없습니다. 지금은 저장소를 받아 직접 만들어야 합니다.', '없어도 보드를 만들 수 있습니다. 점검의 기준은 함께 설치되는 틀린 곳 찾는 도구입니다.'],
      rows: [
       ['있는 것', '코드와 시험 (rust/)'],
       ['아직인 것', '내려받아 바로 쓰는 파일'],
       ['하는 일', ['보드를 한 화면으로 줄이기', '근거 파일이 아직 있는지 보기', '하나가 바뀌면 다시 볼 곳 모으기']],
       ['지금 쓰는 법', 'cargo install --path rust']
      ],
      src: {t: '없어도 스킬은 돈다 — 점검의 기준은 check.mjs다.', at: '보조 도구 안내 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/ab.md'}}},
    {f: 'v_place', id: 'ps_pages', t: 'node', n: '공개 주소 · 관리자 전용', d: 'GitHub Pages', s: 'done', row: 7, col: 0, span: 2, kids: ['ps_engineurl', 'ps_v2'], chain: false,
     rep: {k: '놓인 자리', table: 'place',
      p: ['저장소에 있는 파일을 누구나 웹 주소로 열게 해 주는 자리입니다. GitHub Pages라는 기능을 씁니다.', '보드가 엔진을 받으려면 늘 같은 주소가 있어야 합니다. 저장소의 main에 들어간 파일이 그대로 이 주소에서 나갑니다.'],
      rows: [
       ['무엇이 있나', ['엔진 공용 주소', '공개 보드(아키보드 · 메모 앱)']],
       ['누가 고치나', '직접 고치지 않는다. 관리자가 저장소의 main을 바꾸면 따라 바뀐다'],
       ['어떻게 닿나', 'gamercross.github.io/archi-board']
      ],
      src: {t: '예시 보드: https://gamercross.github.io/archi-board/', at: 'README 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md'}}},
    {f: 'v_place', id: 'ps_engineurl', t: 'tservice', n: '엔진 공용 주소', sub: 'engine/v1/ · 모든 보드가 불러간다', s: 'done', see: 'node_cdn',
     rep: {k: '놓인 자리', table: 'place',
      p: ['보드 틀이 엔진을 불러오는 주소입니다. 틀에는 생김새 한 줄과 그리는 코드 한 줄, 모두 두 줄이 적혀 있습니다.', '이 주소가 바뀌면 이미 만든 보드가 엔진을 찾지 못합니다. 그래서 주소는 그대로 두고 그 안의 엔진만 좋아지게 합니다.'],
      rows: [
       ['무엇이 있나', ['board.js', 'board.css']],
       ['누가 고치나', '관리자가 저장소에서 고친다'],
       ['어떻게 닿나', '보드를 열면 브라우저가 받아 온다. 인터넷이 있어야 한다']
      ],
      src: {t: '<script src="https://gamercross.github.io/archi-board/engine/v1/board.js"></script>', at: '보드 틀 · 엔진을 부르는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/assets/board.html'}}},
    {f: 'v_place', id: 'ps_v2', t: 'tservice', n: '엔진 v2', sub: '형식이 바뀔 때만 따로 낸다', s: 'todo',
     rep: {k: '놓인 자리 · 아직', table: 'place',
      p: ['내용 파일의 형식이 크게 바뀔 때 따로 낼 다음 엔진의 자리입니다. 아직 만들지 않았습니다.', '쓰던 칸의 뜻을 바꾸면 이미 만든 보드가 깨집니다. 그런 바꿈이 꼭 필요할 때만 새 자리를 만들고, 지금 엔진은 그대로 둡니다.'],
      rows: [
       ['지금', '아직 없다'],
       ['언제 만드나', '쓰던 칸의 뜻을 바꾸거나 없애야 할 때'],
       ['그때 v1은', '그대로 남아 옛 보드를 계속 그린다']
      ],
      src: {t: '형식을 깨는 바꿈이 필요하면 engine/v2/를 새로 만들고 데이터는 format: 2로 한다. 그동안 v1은 그대로 둔다.', at: 'README · 엔진을 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#엔진을-고칠-때-관리자'}}},
    {f: 'v_place', id: 'ps_claude', t: 'node', n: 'claude.ai', d: '올리면 생기는 곳', s: 'done', row: 7, col: 2, span: 2, kids: ['ps_art'], chain: false,
     rep: {k: '놓인 자리', table: 'place',
      p: ['보드를 파일 하나로 묶어 claude.ai에 올리면 생기는 자리입니다. 꼭 써야 하는 곳은 아닙니다.', '여기서는 파일 하나만 올리므로 엔진까지 묶어서 올립니다. 카드에 메모를 남기는 기능은 이 자리에서만 됩니다.'],
      rows: [
       ['무엇이 있나', ['묶은 보드', '카드에 적은 메모']],
       ['누가 고치나', '올린 사람이 다시 묶어 같은 주소로 올린다'],
       ['어떻게 닿나', '올린 사람의 주소']
      ],
      src: {t: '엔진을 한 파일에 넣어 묶는다: node <이 스킬 폴더>/scripts/inline.mjs <자리> → <자리>/board.single.html.', at: '보드 그리는 절차서 · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#인터넷-없이--claudeai-아티팩트로-올릴-때'}}},
    {f: 'v_place', id: 'ps_art', t: 'aiface', n: 'claude.ai에 올린 보드', sub: '묶은 한 파일 · 메모는 여기 db에', s: 'done', see: 'art_single',
     rep: {k: '화면', table: 'screen',
      p: ['묶은 한 파일을 claude.ai에 올려 여는 보드입니다. 생김새와 누르는 법은 보통 보드와 같습니다.', '다른 점은 둘입니다. 엔진이 안에 들어 있어 저절로 새로워지지 않고, 메모 칸을 둔 카드 창에는 할 일을 적을 수 있습니다.'],
      rows: [
       ['보이는 것', ['보통 보드와 같은 화면', '메모 칸을 둔 카드 창의 메모']],
       ['누르면 되는 것', ['상자 · 따라가기 · 발표 모드', '메모 더하기 · 끝냄 표시 · 지우기 (쓸 권한이 있을 때)']],
       ['어느 파일', ['board.single.html — 묶는 도구가 만든 파일']]
      ],
      src: {t: '// 카드 메모 — 창의 notes: {collection, key}. claude.ai에서 db가 열리고 쓸 권한이 있을 때만 적는다. 다른 곳에서는 안내만.', at: '그림을 그려 주는 엔진 · 카드 메모', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'v_place', id: 'ps_legend', t: 'resource', n: '읽는 법', d: '범례', row: 8, col: 0, span: 4, kids: ['lg_user', 'lg_admin', 'lg_todo'], chain: false,
     rep: {k: '읽는 법', table: 'place', cols: ['생김새', '뜻'],
      p: ['이 창에서 색과 점선이 무슨 뜻인지 적은 자리입니다. 지도의 범례와 같습니다.', '누가 손대는 것인지 색으로 나눴습니다. 글을 읽지 않아도 내가 고쳐도 되는 것인지 알 수 있게 하려는 것입니다.'],
      rows: [
       ['파랑', '쓰는 사람이 보거나 쓰는 것'],
       ['초록', '관리자만 고치는 것'],
       ['점선', '아직 짓지 않은 것']
      ],
      src: {t: '파랑은 쓰는 사람이 보거나 쓰는 것, 초록은 관리자만 고치는 것, 점선은 아직 짓지 않은 것이다.', at: '이 보드의 내용 파일 · 이 창을 읽는 법', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_place', id: 'lg_user', t: 'aiface', n: '쓰는 사람이 보는 것', sub: '파랑', s: 'done',
     rep: {k: '읽는 법', table: 'place',
      p: ['파란 상자는 쓰는 사람이 직접 보거나 쓰는 것입니다.', '내 컴퓨터의 플러그인, 보드 폴더, 브라우저의 보드 화면이 여기에 들어갑니다.'],
      rows: [
       ['이 창의 보기', ['Claude Code 플러그인', '프로젝트의 보드 폴더', '브라우저의 보드 화면', 'claude.ai에 올린 보드']]
      ],
      src: {t: '파랑은 쓰는 사람이 보거나 쓰는 것', at: '이 보드의 내용 파일 · 이 창을 읽는 법', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_place', id: 'lg_admin', t: 'artifact', n: '관리자 전용', sub: '초록 · 쓰는 사람은 읽기만', s: 'done',
     rep: {k: '읽는 법', table: 'place',
      p: ['초록 상자는 관리자만 고치는 것입니다. 쓰는 사람은 받아서 쓰기만 합니다.', '쓰는 사람이 이것을 복사해 고치면 새 기능을 받지 못합니다. 바꾸고 싶은 것이 있으면 저장소에 이슈로 남깁니다.'],
      rows: [
       ['이 창의 보기', ['스킬 원본', '엔진 원본', '자동 점검', '엔진 공용 주소']]
      ],
      src: {t: '엔진에 없는 기능이 필요하면 이 저장소에 이슈로 남긴다.', at: 'README · 지키는 것', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#지키는-것'}}},
    {f: 'v_place', id: 'lg_todo', t: 'artifact', n: '아직 안 지은 것', sub: '점선 · "아직" 표', s: 'todo',
     rep: {k: '읽는 법', table: 'place',
      p: ['점선 상자는 아직 짓지 않은 것입니다. 귀퉁이에 "아직"이 붙습니다.', '지우지 않고 남겨 두는 까닭은, 없는 것도 있는 것처럼 보이지 않게 하면서 앞으로 들어올 자리를 알리기 위해서입니다.'],
      rows: [
       ['이 창의 보기', ['보조 도구 내려받기', '엔진 v2']]
      ],
      src: {t: '상태는 done이면 표시가 없고, 나머지만 귀퉁이에 쉬운 말(일부 · 아직 · 후보 · 뺌)로 보인다.', at: '내용 파일 형식 · view', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#view--처음-보는-사람용-한-장-엔진-12'}}},

    // =========================================================================
    // 데이터 흐름: v_dataflow (데이터가 움직이는 길)
    // =========================================================================
    {f: 'v_dataflow', id: 'df_src', t: 'bobject', n: '프로젝트 코드 · 문서', sub: '읽기만 · 고치지 않는다', s: 'done', row: 1, col: 0,
     rep: {k: '데이터 · 들어오는 것', table: 'data',
      p: ['보드로 그릴 프로젝트의 코드와 문서입니다. 여기서 부품, 오가는 길, 데이터를 찾습니다.', '읽기만 하고 고치지 않습니다. 보드를 만들다가 코드가 바뀌는 일을 막으려고, 쓰는 파일을 보드 내용 파일 하나로 정했습니다.'],
      rows: [
       ['들어 있는 것', ['코드', 'README · 기획 문서', '화면에 쓰인 글']],
       ['쓰는 곳', '만드는 사람 — 보드 쪽에서는 쓰지 않는다'],
       ['읽는 곳', '그리는 AI'],
       ['보드로 옮기지 않는 것', '키 · 토큰 · 비밀번호 · 서버 주소 · 사람 이름']
      ],
      src: {t: '키 · 토큰 · 비밀번호 · 서버 주소 · 사람 이름은 보드에 쓰지 않는다. 환경 변수는 이름까지만.', at: 'README · 지키는 것', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#지키는-것'}}},
    {f: 'v_dataflow', id: 'df_req', t: 'bobject', n: '요구 문서', sub: 'PRD · README의 요구 번호', s: 'done', row: 1, col: 1,
     rep: {k: '데이터 · 들어오는 것', table: 'data',
      p: ['무엇을 만들어야 하는지 적은 문서입니다. 요구 문서(PRD라고도 합니다)나 README의 기능 목록에 있는 문장과 번호를 가져옵니다.', '요구를 보드의 상자로 옮겨 두면, 어느 부품이 그 요구를 채우는지 선으로 이을 수 있습니다. 요구가 바뀌었을 때 다시 볼 곳도 그 선을 따라 찾습니다.'],
      rows: [
       ['가져오는 것', ['요구 번호와 한 줄', '다 됐는지 판정하는 문장', '확인하는 시험']],
       ['쓰는 곳', '만드는 사람'],
       ['읽는 곳', '그리는 AI'],
       ['번호가 없으면', '번호 칸을 비운다. 지어내지 않는다']
      ],
      src: {t: '요구는 지어내지 않는다 — 문서나 코드에 적힌 것만 상자로 만든다.', at: '코드 읽는 법 · 요구 찾는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md#요구-requirement-찾는-곳'}}},
    {f: 'v_dataflow', id: 'df_xml', t: 'bobject', n: '다른 도구의 그림', sub: '그림 도구끼리 주고받는 파일', s: 'done', row: 1, col: 4,
     rep: {k: '데이터 · 들어오는 것', table: 'data',
      p: ['다른 그림 도구에서 만든 구조 그림 파일입니다. ArchiMate 그림을 주고받는 표준 교환 파일(.xml)을 읽습니다.', '이미 그려 둔 그림이 있는데 처음부터 다시 그리면 아깝습니다. 그래서 상자와 선을 가져와 내용 파일의 첫 모양을 만듭니다.', '다른 도구의 파일에서는 상자와 선만 옵니다. 설명과 순서도는 코드를 읽어 채웁니다.'],
      rows: [
       ['읽는 곳', '가져오기 도구'],
       ['이 도구가 내보낸 파일이면', '모든 칸이 돌아온다'],
       ['다른 도구의 파일이면', '상자와 선만 온다']
      ],
      src: {t: '이 스킬이 내보낸 파일이면 모든 칸이 돌아오고, 다른 도구의 파일이면 상자 · 선만 온다.', at: '보드 그리는 절차서 · 다른 도구와 주고받기', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#다른-도구와-주고받기'}}},
    {f: 'v_dataflow', id: 'df_skill', t: 'acomp', n: 'Claude 스킬', sub: '읽고 칸을 채운다', s: 'done', row: 4, col: 0, span: 2, see: 'ac_skill'},
    {f: 'v_dataflow', id: 'df_check', t: 'acomp', n: '틀린 곳 찾는 도구', sub: '읽기만 · 잘못과 경고를 알린다', s: 'done', row: 4, col: 2, see: 'ac_check'},
    {f: 'v_dataflow', id: 'df_engine', t: 'syssw', n: '그림을 그려 주는 엔진', sub: '읽어서 그린다', s: 'done', row: 4, col: 3, see: 'ac_engine'},
    {f: 'v_dataflow', id: 'df_port', t: 'acomp', n: '내보내기 · 가져오기', sub: '그림 파일 · 계획서 초안', d: '내용 파일을 읽어 마크다운 그림 · 교환 파일 · 계획서와 분석서 초안으로 바꾼다.', s: 'done', row: 4, col: 4, ch: '12/1 · 계획서 뽑기를 더함',
     rep: {k: '일하는 것 · 프로그램', dia: 'act_plan', table: 'work', cols: ['도구', '받는 것', '넘기는 것'],
      p: ['보드 내용을 다른 꼴의 파일로 바꾸거나, 다른 도구의 그림을 보드로 들여오는 도구들입니다.', '보드에만 갇혀 있으면 과제 문서나 다른 그림 도구에 옮길 때 다시 써야 합니다. 그래서 마크다운에 들어가는 그림, 표준 교환 파일, 계획서와 분석서 초안으로 바꿔 줍니다.', '보드에 없는 칸은 지어내지 않고 "아직"으로 남깁니다.'],
      rows: [
       ['내보내기', '내용 파일', '마크다운 그림 · 교환 파일'],
       ['가져오기', '교환 파일', '내용 파일'],
       ['계획서 뽑기', '내용 파일 · 창 사진', '계획서 · 분석서 초안'],
       ['창 사진 찍기', '보드', '창마다 사진 한 장']
      ],
      src: {t: 'archi-board 내보내기 — board-data.js를 다른 도구가 읽는 형식으로 바꾼다. 브라우저 없이 돈다.', at: '내보내는 도구 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/export.mjs'}}},
    {f: 'v_dataflow', id: 'df_data', t: 'dobject', n: '보드 내용 파일', sub: 'board-data.js · 쓰는 곳은 여기 하나', s: 'done', row: 6, col: 0, span: 2, see: 'do_bdata'},
    {f: 'v_dataflow', id: 'df_single', t: 'dobject', n: '묶은 한 파일', sub: '엔진까지 넣은 html', s: 'done', row: 6, col: 2, see: 'art_single'},
    {f: 'v_dataflow', id: 'df_pref', t: 'dobject', n: '보기 기억', sub: '고른 쪽을 이 브라우저에만 남긴다', s: 'done', row: 7, col: 4,
     rep: {k: '데이터 · 남는 것', table: 'data',
      p: ['이 브라우저가 기억하는 "어느 쪽을 봤나"입니다. 처음 보는 사람 쪽과 만드는 사람 쪽 가운데 마지막에 고른 쪽 하나만 남습니다.', '열 때마다 다시 고르지 않게 하려고 남깁니다. 다른 사람이나 다른 컴퓨터로는 가지 않습니다.', '브라우저가 저장을 막아 두어도 보드는 열립니다. 그때는 처음 보는 사람 쪽부터 나옵니다.'],
      rows: [
       ['필드', '고른 쪽 하나 (처음 보는 사람 · 만드는 사람)'],
       ['쓰는 곳', '위 띠의 전환 단추'],
       ['읽는 곳', '보드를 열 때의 엔진'],
       ['언제 사라지나', '브라우저의 저장 내용을 지울 때']
      ],
      src: {t: 'try { localStorage.setItem(\'archi-board:aud:\' + (B.title || \'\'), m); } catch (e) {}', at: '그림을 그려 주는 엔진 · 고른 쪽을 적는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'v_dataflow', id: 'df_out', t: 'dobject', n: '내보낸 파일', sub: '그림 · 교환 파일 · 계획서 초안', d: '계획서 초안에는 창 사진이 들어가고, 보드에 없는 칸은 "아직"으로 남는다.', s: 'done', row: 6, col: 4, ch: '12/1 · 계획서 · 분석서 초안과 창 사진이 더해짐',
     rep: {k: '데이터 · 남는 것', dia: 'cls_plan', table: 'data',
      p: ['보드에서 뽑아낸 파일들입니다. 마크다운에 넣는 그림, 다른 도구로 옮기는 교환 파일, 계획서와 분석서 초안이 있습니다.', '뽑은 순간의 사본이라 보드가 바뀌어도 따라 바뀌지 않습니다. 보드를 고쳤으면 다시 뽑습니다.', '사람이 채운 문서를 덮어쓰지 않게, 다시 뽑을 때는 다른 파일로 뽑아 바뀐 항목만 옮깁니다.'],
      rows: [
       ['들어 있는 것', ['그림(마크다운)', '교환 파일(.xml)', '계획서 · 분석서 초안 (사진을 찍었으면 창 사진도)']],
       ['쓰는 곳', '내보내기 · 계획서 뽑기 도구'],
       ['읽는 곳', ['사람', '다른 그림 도구']],
       ['언제 낡나', '보드를 고쳤을 때. 다시 뽑는다']
      ],
      src: {t: '보드가 바뀌면 다시 뽑는다 — 사람이 채운 문서는 덮어쓰지 않게 다른 파일로 뽑아 바뀐 항목만 옮긴다.', at: '보드 그리는 절차서 · 계획서 뽑기', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#계획서-뽑기'}}},
    {f: 'v_dataflow', id: 'df_art', t: 'aiface', n: 'claude.ai에 올린 보드', sub: '메모는 거기 db에만 남는다', s: 'done', row: 7, col: 2, see: 'art_single',
     rep: {k: '데이터 · 보는 곳', of: 'd_notes', table: 'data',
      p: ['claude.ai에 올린 보드에서 카드에 적는 메모가 어디에 남는지 보여 주는 칸입니다.', '메모는 내용 파일에 들어가지 않고 올린 주소에 딸린 저장 자리에 남습니다. 그래서 보드를 다시 묶어도, 같은 주소로 올리면 메모가 이어집니다.', '내 컴퓨터에서 연 보드에는 이 저장 자리가 없어서 메모를 적을 수 없습니다.'],
      src: {t: '아티팩트에 다시 올릴 때는 같은 주소로 올린다(메모 db 같은 기능이 이어진다).', at: '보드 그리는 절차서 · 다른 도구와 주고받기', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#다른-도구와-주고받기'}}},
    {f: 'v_dataflow', id: 'df_screen', t: 'aiface', n: '보드 화면', sub: '앞면 · 뒷면', s: 'done', row: 7, col: 3, see: 'ac_canvas'},

    // =========================================================================
    // 과목 요구 1: v_course_plan (SW공학 과목 텀 프로젝트 · 프로젝트 관리 계획서 항목 → 보드 칸)
    // =========================================================================
    {f: 'v_course_plan', id: 'cp_r1', t: 'requirement', n: '개요와 목표', sub: '계획서 1.2 · 1.3', no: '계획서 1.2 · 1.3', accept: '무엇을 누구에게 왜 만드는지 한 장으로 보인다.', verify: 'inspection', s: 'done', row: 1, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['계획서의 첫 부분입니다. 무엇을 만들고, 누가 쓰고, 왜 만드는지를 적습니다.', '이것이 분명해야 뒤의 일정과 역할이 무엇을 위한 것인지 알 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '프로젝트의 개요와 목표']
      ],
      src: {t: '목표(goal · outcome)와 원칙(principle) 상자', at: '계획서 뽑기 · 1.3 목표를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a1', t: 'aiface', n: '앞면 한 장 그림', sub: '목표 · 원칙 띠와 누가 쓰나 띠', s: 'done', row: 1, col: 1, span: 2, see: 'v_arch',
     rep: {k: '답하는 칸 · 계획서', table: 'ask',
      p: ['첫 화면 한 장 그림이 개요와 목표에 답합니다. 맨 위 띠가 목표와 지키는 것, 그다음 띠가 쓰는 사람입니다.', '글로 길게 쓰지 않아도 무엇을 누구에게 왜 만드는지가 한 장에 보입니다.'],
      rows: [
       ['과목이 묻는 것', '무엇을 누구에게 왜 만드나'],
       ['답하는 칸', ['목표 · 원칙 띠', '누가 쓰나 띠']]
      ],
      src: {t: '앞면 한 장 그림의 행위자 · 역할', at: '계획서 뽑기 · 1.2 개요를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_r2', t: 'requirement', n: '개발 절차 모형', sub: '계획서 2.1', no: '계획서 2.1', accept: '만드는 차례가 단계로 보인다.', verify: 'inspection', s: 'done', row: 2, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['어떤 단계를 거쳐 만드는지 적는 항목입니다. 개발 절차 모형은 그 단계를 잇는 방식을 말합니다.', '한 번에 쭉 가는지, 작게 만들고 고치기를 되풀이하는지에 따라 일정과 확인하는 때가 달라집니다.'],
      rows: [
       ['과목이 묻는 것', '만드는 차례와 그 방식'],
       ['아직인 것', '절차 모형의 이름과 고른 까닭']
      ],
      src: {t: '늘 — 절차 모형의 이름과 고른 까닭', at: '계획서 뽑기 · 2.1이 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a2', t: 'aiface', n: '말 한마디에서 완성까지', sub: '차례 사슬 · 순환 고리 · 절차 순서도', s: 'done', row: 2, col: 1, span: 2, see: 'v_bpmn',
     rep: {k: '답하는 칸 · 계획서', dia: 'act_create', table: 'ask',
      p: ['차례 그림이 만드는 단계에 답합니다. 시작 말 한마디에서 다섯 걸음이 왼쪽에서 오른쪽으로 이어집니다.', '고치기까지 한 바퀴로 도는 그림은 만드는 사람 쪽에, 갈림길까지 펼친 순서도는 절차 창에 있습니다.'],
      rows: [
       ['과목이 묻는 것', '만드는 차례가 단계로 보이나'],
       ['답하는 칸', ['차례 그림의 다섯 걸음', '여섯 걸음이 도는 고리', '만들기 · 고치기 · 꺼내기 순서도']],
       ['아직인 것', '절차 모형의 이름과 고른 까닭']
      ],
      src: {t: 'ring 창의 고리 차례, 차례 그림의 시작 사건 → 틀(kids) 안의 단계', at: '계획서 뽑기 · 2.1을 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_r3', t: 'requirement', n: 'WBS와 개발 일정', sub: '계획서 2.2 · 2.4', no: '계획서 2.2 · 2.4', accept: '일의 묶음과 시기가 막대로 보인다.', verify: 'inspection', s: 'part', row: 3, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['할 일을 잘게 쪼개고(WBS라고 부릅니다) 언제 할지 적는 항목입니다.', '큰 일 하나로 적으면 얼마나 걸릴지 짐작하기 어렵고, 늦어져도 어디가 늦는지 모릅니다.'],
      rows: [
       ['과목이 묻는 것', '일을 쪼갠 목록과 일정'],
       ['아직인 것', '일을 더 잘게 쪼갠 나무 그림']
      ],
      src: {t: '늘 — 더 잘게 쪼갠 나무', at: '계획서 뽑기 · 2.2가 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a3', t: 'aiface', n: '만드는 순서 간트', sub: '시기 × 일 막대 · 일을 쪼갠 나무 모양은 없음', s: 'part', row: 3, col: 1, span: 2, see: 'roadmap',
     rep: {k: '답하는 칸 · 계획서', table: 'ask',
      p: ['만드는 순서를 시기와 일 막대로 그린 창입니다. 시기 셋 아래에 일 일곱 개가 놓여 있습니다.', '일을 시기 아래로 한 단계만 나눴기 때문에 "일부"입니다. 더 잘게 쪼갠 나무는 아직 없습니다.'],
      rows: [
       ['과목이 묻는 것', '일의 묶음과 시기가 막대로 보이나'],
       ['답하는 칸', '만든 단계 창의 시기 셋 · 일 일곱'],
       ['아직인 것', '일을 더 잘게 쪼갠 나무']
      ],
      src: {t: 'time 창의 시기(plateau) › 일(wp) 두 단계', at: '계획서 뽑기 · 2.2를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_r4', t: 'requirement', n: '팀 구조와 역할', sub: '계획서 3.1 · 3.2', no: '계획서 3.1 · 3.2', accept: '누가 무엇을 맡는지 보인다.', verify: 'inspection', s: 'part', row: 4, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['팀이 어떤 모양이고 누가 무엇을 맡는지 적는 항목입니다.', '맡은 사람이 없는 일은 끝까지 아무도 하지 않기 쉽습니다.'],
      rows: [
       ['과목이 묻는 것', '팀 구조와 역할 · 책임'],
       ['아직인 것', ['팀 구조', '역할마다 맡은 사람']]
      ],
      src: {t: '늘 — 사람 이름', at: '계획서 뽑기 · 3.2가 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a4', t: 'aiface', n: '누가 와서 무엇을 하나', sub: '역할 넷 · 사람 이름과 담당은 적지 않음', s: 'part', row: 4, col: 1, span: 2, see: 'v_usecase',
     rep: {k: '답하는 칸 · 계획서', dia: 'uc_all', table: 'ask',
      p: ['보드를 쓰는 역할 넷과 저마다 하고 싶은 일을 그린 창입니다.', '공개된 보드라 사람 이름은 적지 않습니다. 팀 안에서 누가 맡는지도 여기에는 없어서 "일부"입니다. 이름은 뽑은 계획서에 사람이 채웁니다.'],
      rows: [
       ['과목이 묻는 것', '누가 무엇을 맡나'],
       ['답하는 칸', '역할 넷과 하고 싶은 일'],
       ['아직인 것', ['팀 구조', '역할마다 맡은 사람']]
      ],
      src: {t: '사람 이름 · 날짜 · 담당은 보드에 쓰지 않으므로(공개 저장소) 늘 [아직]이다. 뽑은 문서에서 사람이 채운다.', at: '계획서 뽑기 · 지키는 것', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#지키는-것--지어내지-않는다'}}},
    {f: 'v_course_plan', id: 'cp_r5', t: 'requirement', n: '변경 · 산출물 관리', sub: '계획서 4.2 · 4.3', no: '계획서 4.2 · 4.3', accept: '바뀐 곳과 다시 볼 곳을 찾을 수 있다.', verify: 'demonstration', s: 'done', row: 5, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['만드는 도중에 바뀐 것을 어떻게 다루고, 나온 파일을 어떻게 관리하는지 적는 항목입니다.', '바뀐 것을 적어 두지 않으면 문서와 코드가 서로 다른 말을 하게 됩니다.'],
      rows: [
       ['과목이 묻는 것', '변경 관리와 산출물 관리'],
       ['아직인 것', ['바꿈을 누가 정하고 승인하나', '이름 붙이는 규칙 · 담당']]
      ],
      src: {t: '바뀜 표시(ch), 대응표가 가리키는 절차 그림', at: '계획서 뽑기 · 4.2를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a5', t: 'aiface', n: '고치기 절차 · 바뀜 표시', sub: '영향 보기 · 올릴 때 자동 점검', s: 'done', row: 5, col: 1, span: 2, see: 'v_proc',
     rep: {k: '답하는 칸 · 계획서', dia: 'act_impact', table: 'ask',
      p: ['고치기 순서도와 "바뀜" 표시가 이 항목에 답합니다. 바뀐 요구에서 시작해 다시 볼 곳을 찾고, 고친 칸에 날짜를 남깁니다.', '저장소에 올릴 때마다 점검이 저절로 돕니다. 초록이어야 main에 병합되고, main에 들어가야 공개 주소에 나갑니다.'],
      rows: [
       ['과목이 묻는 것', '바뀐 곳과 다시 볼 곳을 찾을 수 있나'],
       ['답하는 칸', ['고치기 순서도', '"바뀜" 표시', '"이것이 바뀌면" 비추기', '올릴 때마다 도는 점검']],
       ['아직인 것', ['바꿈을 누가 정하고 승인하나', '이름 붙이는 규칙 · 담당']]
      ],
      src: {t: '고친 상자에는 ch를 달아 \'바뀜\' 표시를 붙인다.', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'v_course_plan', id: 'cp_r6', t: 'requirement', n: '개발 환경', sub: '계획서 5.1 ~ 5.3', no: '계획서 5.1 ~ 5.3', accept: '무엇이 어디서 도는지 보인다.', verify: 'inspection', s: 'part', row: 6, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['무엇 위에서 만들고 돌리는지 적는 항목입니다. 하드웨어, 소프트웨어, 그 밖의 환경으로 나뉩니다.', '환경이 적혀 있어야 다른 사람이 같은 것을 다시 돌려 볼 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '하드웨어 · 소프트웨어 · 기타 환경'],
       ['아직인 것', ['하드웨어 사양', '기타 개발 환경']]
      ],
      src: {t: '늘 — 사양', at: '계획서 뽑기 · 5.1이 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a6', t: 'aiface', n: '무엇이 어디에 있나', sub: '소프트웨어 자리는 있음 · 하드웨어 사양은 없음', s: 'part', row: 6, col: 1, span: 2, see: 'v_place',
     rep: {k: '답하는 칸 · 계획서', table: 'ask',
      p: ['내 컴퓨터, 공개 저장소, 공개 주소, claude.ai에 무엇이 있는지 그린 창입니다.', '프로그램이 어디서 도는지는 보이지만 컴퓨터 사양은 없어서 "일부"입니다.'],
      rows: [
       ['과목이 묻는 것', '무엇이 어디서 도나'],
       ['답하는 칸', ['자리 네 곳', '자리마다 든 것과 고치는 사람']],
       ['아직인 것', ['하드웨어 사양', '기타 개발 환경']]
      ],
      src: {t: '점검 스크립트는 Node 18 이상이 있어야 돈다.', at: 'README · 설치', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#설치--claude-code에서-두-줄'}}},
    {f: 'v_course_plan', id: 'cp_r7', t: 'requirement', n: '산출물 · 작성일 · 담당자', sub: '계획서 6.1 · 6.2', no: '계획서 6.1 · 6.2', accept: '산출물마다 날짜와 담당이 보인다.', verify: 'inspection', s: 'part', row: 7, col: 0,
     rep: {k: '과목 요구 · 계획서', table: 'req',
      p: ['만들어 낼 것의 목록과, 저마다 언제 누가 쓰는지 적는 항목입니다.', '산출물은 만들어서 남기는 것을 말합니다. 문서일 수도 있고 프로그램일 수도 있습니다.'],
      rows: [
       ['과목이 묻는 것', '산출물과 작성일 · 담당자'],
       ['아직인 것', ['작성일', '검토자 · 책임자']]
      ],
      src: {t: '늘 — 날짜 · 검토자 · 책임자', at: '계획서 뽑기 · 6.2가 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a7', t: 'aiface', n: '구성과 위치 · 데이터 흐름', sub: '무엇 · 어디는 있음 · 날짜와 담당은 없음', s: 'part', row: 7, col: 1, span: 2, see: 'v_dataflow',
     rep: {k: '답하는 칸 · 계획서', table: 'ask',
      p: ['무엇이 남고 어디로 가는지는 자리 창과 데이터 흐름 창에 있습니다.', '날짜와 사람은 공개된 보드에 적지 않아서 "일부"입니다. 뽑은 계획서에서 사람이 채웁니다.'],
      rows: [
       ['과목이 묻는 것', '산출물마다 날짜와 담당이 보이나'],
       ['답하는 칸', ['무엇이 어디에 있나', '내용 파일 하나가 어디로 가나']],
       ['아직인 것', ['작성일', '검토자 · 책임자']]
      ],
      src: {t: 'dataMap.data와 산출물(artifact) 상자', at: '계획서 뽑기 · 6.1을 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_r8', t: 'requirement', n: '리스크 관리', sub: '계획서 7.1', no: '계획서 7.1', accept: '걱정되는 곳과 대응이 보인다.', verify: 'analysis', s: 'todo', row: 8, col: 0,
     rep: {k: '과목 요구 · 계획서 · 아직', table: 'req',
      p: ['일이 틀어질 수 있는 곳을 미리 적고 어떻게 할지 정해 두는 항목입니다.', '아직 정하지 않았습니다. 무엇을 걱정하고 어떻게 줄일지는 만드는 사람이 정할 몫이라, 보드가 대신 채우지 않습니다.'],
      rows: [
       ['과목이 묻는 것', '걱정되는 곳과 대응'],
       ['아직인 것', ['걱정되는 일의 목록', '일어날 만한 정도와 일어났을 때의 크기', '줄이는 방법', '그래도 일어나면 할 일', '맡은 사람']]
      ],
      src: {t: '늘 — 줄이는 방법 · 대안 · 담당', at: '계획서 뽑기 · 7.1이 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_a8', t: 'aiface', n: '걱정되는 곳 차트', sub: '걱정되는 정도를 매긴 차트가 아직 없다', s: 'todo', row: 8, col: 1, span: 2, see: 'v_insight',
     rep: {k: '답하는 칸 · 계획서 · 아직', table: 'ask',
      p: ['걱정되는 정도를 매긴 차트가 들어올 자리입니다. 아직 없습니다.', '지금 있는 차트 셋은 이어진 선, 일을 넘긴 횟수, 어디까지 만들었나를 센 것입니다. 많이 이어진 부품은 고칠 때 조심할 곳을 알려 주지만, 그것만으로 위험이라고 할 수는 없습니다.'],
      rows: [
       ['과목이 묻는 것', '걱정되는 곳과 대응이 보이나'],
       ['답하는 칸', '아직 없다'],
       ['아직인 것', ['매기는 기준', '부품마다 매긴 값과 근거', '줄이는 방법']]
      ],
      src: {t: '열지도(insights의 heatmap)에서 가장 나쁜 쪽 값과 그 칸의 notes', at: '계획서 뽑기 · 7.1을 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#계획서--항목마다-읽는-곳'}}},
    {f: 'v_course_plan', id: 'cp_r9', t: 'requirement', n: '팀 미팅 계획', sub: '계획서 4.1', no: '계획서 4.1', accept: '언제 누가 모여 무엇을 정하는지 보인다.', verify: 'inspection', s: 'todo', row: 9, col: 0,
     rep: {k: '과목 요구 · 계획서 · 아직', table: 'req',
      p: ['언제 누가 모여 무엇을 정하는지 적는 항목입니다.', '회의 계획은 사람의 약속이라 코드를 읽어서는 나오지 않습니다. 보드에는 답이 없고, 계획서에 사람이 씁니다.'],
      rows: [
       ['과목이 묻는 것', '팀 미팅 계획'],
       ['아직인 것', ['모이는 때와 곳', '모이는 사람', '정할 것과 기록하는 법']]
      ],
      src: {t: '그 칸은 사람이 채운다 — 에이전트가 채워 달라는 말을 듣기 전에는 채우지 않는다.', at: '계획서 뽑기 · 지키는 것', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#지키는-것--지어내지-않는다'}}},
    {f: 'v_course_plan', id: 'cp_a9', t: 'aiface', n: '답하는 칸 없음', sub: '회의 계획은 계획서에 따로 쓴다', s: 'todo', row: 9, col: 1, span: 2,
     rep: {k: '답하는 칸 · 계획서 · 아직', table: 'ask',
      p: ['이 항목에 답하는 칸이 보드에 없다는 것을 드러내 둔 자리입니다.', '빈 줄을 지우면 평가자는 빠뜨린 것인지 일부러 뺀 것인지 알 수 없습니다. 그래서 "없음"도 칸으로 남겼습니다.'],
      rows: [
       ['과목이 묻는 것', '언제 누가 모여 무엇을 정하나'],
       ['답하는 칸', '없다. 계획서에 따로 쓴다'],
       ['아직인 것', '팀 미팅 계획 전체']
      ],
      src: {t: '요구의 상태가 todo(답하는 칸 없음)면 그 항목은 읽지 않고 [아직]으로 둔다.', at: '계획서 뽑기 · 과목 요구 대응표', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#과목-요구-대응표가-있으면'}}},

    // =========================================================================
    // 과목 요구 2: v_course_req (요구사항 분석서 항목 → 보드 칸)
    // =========================================================================
    {f: 'v_course_req', id: 'cr_r1', t: 'requirement', n: '문맥도와 유즈케이스 그림', sub: '분석서 2.1', no: '분석서 2.1', accept: '행위자와 그들이 하는 일이 한 장에 보인다.', verify: 'inspection', s: 'done', row: 1, col: 0,
     rep: {k: '과목 요구 · 분석서', dia: 'uc_all', table: 'req',
      p: ['시스템 밖에 누가 있고, 그 사람들이 무엇을 하는지 그리는 항목입니다.', '문맥도는 시스템 하나를 가운데 두고 바깥의 사람과 이은 그림이고, 유즈케이스 그림은 그 사람이 하는 일을 적은 그림입니다.'],
      rows: [
       ['과목이 묻는 것', '문맥도와 유즈케이스 그림']
      ],
      src: {t: '행위자와 선으로 이어진 서비스 · 프로세스, usecases 목록', at: '계획서 뽑기 · 분석서 2.1.2를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a1', t: 'aiface', n: '누가 와서 무엇을 하나', sub: '행위자 넷 · 하고 싶은 일 · 여는 칸', s: 'done', row: 1, col: 1, span: 2, see: 'v_usecase',
     rep: {k: '답하는 칸 · 분석서', dia: 'uc_all', table: 'ask',
      p: ['사람 넷, 저마다 하고 싶은 일, 그때 여는 칸을 위에서 아래로 이은 창입니다.', '사람 하나를 고르고 아래로 내려 읽으면 그 사람이 이 도구로 무엇을 얻는지 알 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '행위자와 하는 일이 한 장에 보이나'],
       ['답하는 칸', ['사람 넷', '하고 싶은 일 넷', '여는 칸 넷']]
      ],
      src: {t: '위 띠의 사람마다 아래로 읽는다. 맨 아래가 그 사람이 보드에서 여는 칸이다.', at: '이 보드의 내용 파일 · 이 창을 읽는 법', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'v_course_req', id: 'cr_r2', t: 'requirement', n: '유즈케이스 설명', sub: '분석서 2.2', no: '분석서 2.2', accept: '유즈케이스마다 차례와 갈래가 글로 보인다.', verify: 'inspection', s: 'done', row: 2, col: 0,
     rep: {k: '과목 요구 · 분석서', table: 'req',
      p: ['유즈케이스마다 어떤 차례로 진행되고 어디서 갈라지는지 글로 적는 항목입니다.', '그림만 보면 "보드를 만든다"까지는 알아도, 잘못이 나왔을 때 어떻게 되는지는 알 수 없습니다.'],
      rows: [
       ['과목이 묻는 것', '유즈케이스 설명'],
       ['아직인 것', ['유즈케이스마다 중요도', '유즈케이스의 종류']]
      ],
      src: {t: '늘 — 중요도 · 종류', at: '계획서 뽑기 · 분석서 2.2가 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a2', t: 'aiface', n: '유저 스토리 장면', sub: '순서도 칸을 누르면 누가 · 왜 · 갈래', s: 'done', row: 2, col: 1, span: 2, see: 'arch_4tier',
     rep: {k: '답하는 칸 · 분석서', dia: 'act_create', table: 'ask',
      p: ['순서도 카드를 누르면 열리는 이야기가 답합니다. 누가 무엇을 왜 하는지 먼저 나오고, 장면을 하나씩 따라갑니다.', '안 되는 때와 끝나고 남는 것도 함께 나와서, 과목에서 쓰는 유즈케이스 설명 표로 옮길 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '차례와 갈래가 글로 보이나'],
       ['답하는 칸', ['누가 · 무엇을 · 왜', '장면마다 보는 것과 안에서 일어나는 일', '갈래 · 끝나면 남는 것']],
       ['아직인 것', '중요도 · 종류']
      ],
      src: {t: '누가 · 무엇을 · 왜가 먼저 나오고, 장면을 하나씩 따라가면', at: 'README · 유저 스토리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#유저-스토리'}}},
    {f: 'v_course_req', id: 'cr_r3', t: 'requirement', n: '정적 분석 · CRC 카드', sub: '분석서 3.1 · 3.2', no: '분석서 3.1 · 3.2', accept: '부품마다 맡은 일과 함께 일하는 부품이 보인다.', verify: 'inspection', s: 'done', row: 3, col: 0,
     rep: {k: '과목 요구 · 분석서', dia: 'cls_all', table: 'req',
      p: ['시스템이 무엇으로 이루어졌는지, 부품마다 무엇을 맡는지 적는 항목입니다.', 'CRC 카드는 부품 하나를 카드 하나로 두고 맡은 일(책임)과 함께 일하는 부품(협력)을 적는 방법입니다.'],
      rows: [
       ['과목이 묻는 것', '정적 분석과 CRC 카드']
      ],
      src: {t: '객체의 one = 책임, 순서도에서 오가는 부품 + calls · extra = 협력', at: '계획서 뽑기 · 분석서 3.2를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a3', t: 'aiface', n: '객체 지도 카드', sub: '맡은 일 · 부르는 것 = 책임 · 협력', s: 'done', row: 3, col: 1, span: 2, see: 'objects',
     rep: {k: '답하는 칸 · 분석서', dia: 'cls_all', table: 'ask',
      p: ['객체 지도의 카드 하나가 CRC 카드 한 장에 해당합니다. 맡은 일이 책임이고, 부르는 것이 협력입니다.', '카드는 사람 · 화면 · 기능 · 바탕 네 층으로 나눠 놓았고, 선이 굵을수록 자주 오가는 사이입니다.'],
      rows: [
       ['과목이 묻는 것', '맡은 일과 함께 일하는 부품이 보이나'],
       ['답하는 칸', ['카드 열하나', '카드마다 맡은 일 · 부르는 것 · 꼭 지킬 약속 · 파일']]
      ],
      src: {t: '객체 사이 선은 엔진이 순서도의 화살표(답 제외)를 세어 그린다. 굵을수록 자주 오간다.', at: '내용 파일 형식 · objectMap', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#objectmap--객체-지도'}}},
    {f: 'v_course_req', id: 'cr_r4', t: 'requirement', n: '동적 분석', sub: '분석서 3.3', no: '분석서 3.3', accept: '유즈케이스마다 부품 사이 차례가 보인다.', verify: 'inspection', s: 'done', row: 4, col: 0,
     rep: {k: '과목 요구 · 분석서', dia: 'seq_create', table: 'req',
      p: ['부품이 시간 순서대로 무엇을 주고받는지 적는 항목입니다.', '정적 분석이 "무엇이 있나"라면 동적 분석은 "어떻게 움직이나"입니다. 보통 시퀀스 다이어그램(차례를 위에서 아래로 그린 그림)으로 그립니다.'],
      rows: [
       ['과목이 묻는 것', '동적 분석']
      ],
      src: {t: 'usecases의 steps를 표로 (차례 · 보내는 쪽 · 받는 쪽 · 하는 일 · 갈래)', at: '계획서 뽑기 · 분석서 3.3을 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a4', t: 'aiface', n: '유즈케이스 순서도', sub: '세로 줄 × 차례 · 흐름 · 절차 그림', s: 'done', row: 4, col: 1, span: 2, see: 'v_usecase',
     rep: {k: '답하는 칸 · 분석서', dia: 'seq_create', table: 'ask',
      p: ['창 아래의 순서도가 답합니다. 세로 줄 하나가 사람이나 부품 하나이고, 위에서 아래로 시간이 흐릅니다.', '실선은 부탁, 점선은 돌려주는 답입니다. 한 칸씩 누르며 따라갈 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '유즈케이스마다 부품 사이 차례가 보이나'],
       ['답하는 칸', ['유즈케이스마다 순서도 하나', '칸마다 보내는 쪽 · 받는 쪽 · 하는 일', '그 경우에만 지나는 갈래']]
      ],
      src: {t: 'r: 돌려주는 답(점선)', at: '내용 파일 형식 · lanes · usecases', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#lanes--usecases--순서도'}}},
    {f: 'v_course_req', id: 'cr_r5', t: 'requirement', n: '인터페이스 분석', sub: '분석서 4', no: '분석서 4', accept: '사람이 만나는 화면과 입구가 보인다.', verify: 'inspection', s: 'part', row: 5, col: 0,
     rep: {k: '과목 요구 · 분석서', table: 'req',
      p: ['사람이 만나는 화면과, 시스템에 들어가는 입구를 적는 항목입니다.', '인터페이스는 둘이 만나는 자리를 말합니다. 사람에게는 화면과 단추이고, 프로그램에게는 부르는 명령입니다.'],
      rows: [
       ['과목이 묻는 것', '인터페이스 분석'],
       ['아직인 것', '화면 사진을 모은 창']
      ],
      src: {t: 'screens가 없으면 — 화면 사진', at: '계획서 뽑기 · 분석서 4가 비는 까닭', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a5', t: 'aiface', n: '화면 띠 · 상세 부품', sub: '전환 띠 · 보드 · 옆 칸 · 화면 사진은 없음', s: 'part', row: 5, col: 1, span: 2, see: 'arch_4tier',
     rep: {k: '답하는 칸 · 분석서', table: 'ask',
      p: ['첫 화면의 "무엇을 보나" 띠와, 만드는 사람 쪽의 화면 상자들이 답합니다. 위 띠, 보드, 옆 칸, 따라가기, 발표 모드가 있습니다.', '화면마다 보이는 것과 누르면 되는 것은 적었지만, 화면 사진을 모은 창은 없어서 "일부"입니다.'],
      rows: [
       ['과목이 묻는 것', '사람이 만나는 화면과 입구가 보이나'],
       ['답하는 칸', ['화면 상자', '부품 카드의 받는 입구']],
       ['아직인 것', '화면 사진']
      ],
      src: {t: '접점(aiface) 상자, 객체의 api, screens', at: '계획서 뽑기 · 분석서 4를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_r6', t: 'requirement', n: '제약사항', sub: '분석서 5', no: '분석서 5', accept: '지켜야 할 규칙이 보인다.', verify: 'inspection', s: 'done', row: 6, col: 0,
     rep: {k: '과목 요구 · 분석서', table: 'req',
      p: ['만들 때 꼭 지켜야 하는 규칙을 적는 항목입니다.', '무엇을 할 수 있는지만 적으면 해서는 안 되는 일이 빠집니다. 한도나 금지도 요구만큼 중요합니다.'],
      rows: [
       ['과목이 묻는 것', '제약사항']
      ],
      src: {t: '원칙 · 제약 · 행동 방침 · 비기능 요구, 데이터의 lim · never', at: '계획서 뽑기 · 분석서 5를 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a6', t: 'aiface', n: '지키는 원칙 · 금지 칸', sub: '쉬운 말 · 25상자 · 코드에 있는 것만', s: 'done', row: 6, col: 1, span: 2, see: 'v_method',
     rep: {k: '답하는 칸 · 분석서', table: 'ask',
      p: ['지키는 원칙과 순서도의 금지 칸이 답합니다. 금지 칸은 그 일을 하게 되는 자리 바로 옆에 붙어 있습니다.', '한 장에 상자 25개, 이름 22자처럼 셀 수 있는 규칙은 틀린 곳 찾는 도구가 셉니다.'],
      rows: [
       ['과목이 묻는 것', '지켜야 할 규칙이 보이나'],
       ['답하는 칸', ['원칙 상자', '순서도의 금지 칸 셋', '데이터에 남기지 않는 것']]
      ],
      src: {t: '한 장에 상자 25개 안쪽(30개가 넘으면 점검이 경고한다).', at: '앞면 만드는 법 · 그림 둘이 기본이다', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#2-그림-둘이-기본이다'}}},
    {f: 'v_course_req', id: 'cr_r7', t: 'requirement', n: '요구사항 추적표', sub: '분석서 6', no: '분석서 6', accept: '요구마다 채우는 칸과 다시 볼 곳이 보인다.', verify: 'demonstration', s: 'done', row: 7, col: 0,
     rep: {k: '과목 요구 · 분석서', table: 'req',
      p: ['요구마다 그것을 채운 설계와 확인한 방법을 한 줄로 이어 적는 표입니다.', '이 표가 있으면 빠뜨린 요구를 찾을 수 있고, 요구가 바뀌었을 때 어디를 고쳐야 하는지 알 수 있습니다.'],
      rows: [
       ['과목이 묻는 것', '요구사항 추적표']
      ],
      src: {t: '요구(requirement)마다 no · accept · verify · 채우는 칸(realization 선) · tests · 상태', at: '계획서 뽑기 · 분석서 6을 읽는 곳', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/plan.md#분석서--항목마다-읽는-곳'}}},
    {f: 'v_course_req', id: 'cr_a7', t: 'aiface', n: '이 대응표 · 영향 보기', sub: '요구 → 칸 · 바뀌면 다시 볼 곳', s: 'done', row: 7, col: 1, span: 2, see: 'v_course_plan',
     rep: {k: '답하는 칸 · 분석서', dia: 'act_impact', table: 'ask',
      p: ['대응표 두 창이 그대로 추적표입니다. 왼쪽 요구에 오른쪽 답하는 칸이 선으로 이어져 있습니다.', '요구를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 칸만 밝게 남습니다.'],
      rows: [
       ['과목이 묻는 것', '요구마다 채우는 칸과 다시 볼 곳이 보이나'],
       ['답하는 칸', ['요구 → 답하는 칸의 선', '"이 요구가 바뀌면" 비추기', '일부 · 아직 표시']]
      ],
      src: {t: '이 창 자체가 요구사항 추적표다', at: '이 보드의 내용 파일 · 이 창을 읽는 법', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},

    // =========================================================================
    // 1. 앞면 창 1: v_arch (유저층 · UI · 기능 · 인프라 4계층 한 장 그림) — 20개 상자, 쉬운 말
    // =========================================================================
    // 띠 0: 목표 · 원칙 (row: 0)
    {f: 'v_arch', id: 'va_goal', t: 'goal', n: '말 한마디로 그림 한 장', sub: '구조를 설명하는 문서를 따로 쓰지 않는다', d: '코드를 읽어 누구나 둘러볼 수 있는 보드 한 장을 만든다.', row: 0, col: 0, see: 'g_oneword'},
    {f: 'v_arch', id: 'va_pr1', t: 'principle', n: '5초 안에 알아본다', sub: '처음 보는 사람에게는 쉬운 말로', d: '처음 보는 사람이 보는 앞면과 만드는 사람이 보는 뒷면을 나눈다.', row: 0, col: 1, see: 'pr_dual'},
    {f: 'v_arch', id: 'va_pr2', t: 'principle', n: '코드에 있는 것만 그린다', sub: '짐작하지 않고 근거를 적는다', d: '코드에서 확인한 것만 적고, 매긴 값에는 기준과 근거를 함께 적는다.', row: 0, col: 2, see: 'pr_fact'},
    {f: 'v_arch', id: 'va_cap', t: 'capability', n: '다시 만들지 않아도 좋아진다', sub: '그려 주는 엔진은 한 곳에서 고친다', d: '보드가 엔진을 공용 주소에서 받아 오므로, 엔진을 고치면 이미 만든 보드도 함께 좋아진다.', row: 0, col: 3, see: 'cap_zeromaint'},

    // 띠 1: 1계층 · 유저층 (row: 1)
    {f: 'v_arch', id: 'va_u_view', t: 'bactor', n: '처음 보는 사람', sub: '기획자 · 평가자 · 새 팀원', d: '코드는 모르지만 무엇이고 어떻게 도는지 빨리 알고 싶은 사람.', row: 1, col: 0, see: 'ba_viewer'},
    {f: 'v_arch', id: 'va_u_build', t: 'bactor', n: '만드는 사람', sub: '코드를 쓰고 고치는 사람', d: '부품이 어디 있고 무엇과 이어졌는지 보며 개발하는 사람.', row: 1, col: 1, see: 'ba_builder'},
    {f: 'v_arch', id: 'va_u_agent', t: 'bactor', n: '그리는 AI', sub: '절차를 따라 보드를 그린다', d: '코드를 읽고, 보드 내용을 적고, 틀린 곳이 없을 때까지 고치는 Claude.', row: 1, col: 2, see: 'ba_agent'},
    {f: 'v_arch', id: 'va_u_maint', t: 'brole', n: '엔진을 돌보는 사람', sub: '엔진과 점검 규칙을 고친다', d: '이미 만든 보드가 깨지지 않게 엔진과 점검 규칙을 고치는 사람.', row: 1, col: 3, see: 'node_cdn',
     rep: {k: '사람 · 액터',
      p: ['그림을 그려 주는 엔진과 점검 규칙을 고치는 사람입니다. 보드를 쓰는 사람과 달리, 이 사람이 고친 것은 엔진을 공용 주소에서 받는 모든 보드에 나타납니다.', '그래서 지킬 규칙이 하나 더 있습니다. 이미 쓰고 있는 칸의 뜻을 바꾸거나 지우지 않고, 새 칸을 더하기만 합니다.'],
      rows: [
       ['고치는 것', ['그려 주는 엔진', '틀린 곳 찾는 도구 · 묶는 도구', '절차서']],
       ['올리기 전에', ['엔진 문법 검사', '보드 둘 점검', '쇼케이스와 계획서 견본 다시 만들기']],
       ['하지 않는 것', '쓰고 있는 칸의 뜻을 바꾸기 · 칸 지우기']
      ],
      src: {t: '이미 있는 칸의 뜻을 바꾸거나 칸을 지우면 모든 사람의 보드가 깨진다.', at: 'README · 엔진을 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#엔진을-고칠-때-관리자'}}},

    // 띠 2: 2계층 · 사용자 인터페이스 (row: 2)
    {f: 'v_arch', id: 'va_ui_sw', t: 'aiface', n: '보는 사람 고르기', sub: '처음 보는 사람 · 만드는 사람', d: '누가 보느냐에 따라 필요한 창과 단추만 보여 주는 위쪽 띠.', row: 2, col: 0, see: 'ac_shell'},
    {f: 'v_arch', id: 'va_ui_cv', t: 'aiface', n: '끝없이 넓은 보드', sub: '끌어서 옮기고 키워서 본다', d: '멀리서는 창 제목이, 가까이서는 상자와 선이 보인다. 왼쪽 아래 작은 지도로 자리를 안다.', row: 2, col: 1, see: 'ac_canvas'},
    {f: 'v_arch', id: 'va_ui_pn', t: 'aiface', n: '눌러서 자세히 보기', sub: '설명 · 순서 · 차트가 옆 칸에 나온다', d: '상자를 누르면 설명과 이어진 것이 나오고, 순서도를 한 칸씩 따라간다.', row: 2, col: 2, see: 'ac_panel'},
    {f: 'v_arch', id: 'va_ui_new', t: 'aiface', n: '발표하며 보여 주기', sub: '창을 한 장씩 넘긴다', d: '처음 온 사람을 차례로 안내하고, 발표할 때는 지금 창만 크게 보인다.', s: 'done', row: 2, col: 3, see: 'ui_pres'},

    // 띠 3: 3계층 · 기능 (BPMN 프로세스 사슬, row: 3)
    {f: 'v_arch', id: 'va_ev', t: 'bevent', n: '"보드 만들어 줘"', sub: '말 한마디로 시작', d: '새로 만들거나 고쳐 달라고 말하면 시작된다.', row: 3, col: 0, see: 'be_req'},
    {f: 'v_arch', id: 'va_proc', t: 'bprocess', n: '보드가 만들어지는 차례', row: 3, col: 1, span: 3, kids: ['va_p1', 'va_p2', 'va_p3', 'va_p4'], see: 'bpmn_loop',
     rep: {k: '하는 일 · 차례', dia: 'act_create', table: 'work', cols: ['걸음', '받는 것', '하는 일', '넘기는 것'],
      p: ['보드 한 장이 만들어지는 네 걸음입니다. 쉬운 그림, 코드 읽기, 적고 점검하기, 열어 보기 차례로 갑니다.', '부품부터 그리면 처음 보는 사람이 볼 그림이 맨 뒤로 밀립니다. 그래서 앞면 그림을 첫 걸음에 두었습니다.', '세 번째 걸음에서 잘못이 나오면 고치고 다시 점검합니다. 잘못이 0개가 되어야 열어 보는 걸음으로 갑니다.'],
      rows: [
       ['쉬운 그림부터', '누가 볼지 한 줄', '네 질문에 답하는 그림을 그린다', '앞면 두 장'],
       ['코드 읽기', '프로젝트 코드 · 문서', '부품 → 오가는 길 → 데이터를 찾는다', '확인한 사실'],
       ['적고 틀린 곳 찾기', '앞의 둘', '내용 파일에 쓰고 점검한다', '잘못 0개인 내용 파일'],
       ['열어서 확인', '내용 파일', '브라우저로 연다', '보드 한 장']
      ],
      src: {t: '점검한다. node <이 스킬 폴더>/scripts/check.mjs <자리>/board-data.js — 잘못이 0개가 될 때까지 고친다.', at: '보드 그리는 절차서 · 새로 만들 때 6번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'v_arch', id: 'va_p1', t: 'bprocess', n: '쉬운 그림부터', d: '누가 쓰는지 정하고, 네 질문에 답하는 앞면 그림을 먼저 그린다.', see: 'bp_front'},
    {f: 'v_arch', id: 'va_p2', t: 'bprocess', n: '코드 읽기', d: '부품 → 오가는 길 → 데이터 → 매길 값 차례로, 코드에 있는 것만 모은다.', see: 'bp_read'},
    {f: 'v_arch', id: 'va_p3', t: 'bprocess', n: '적고 틀린 곳 찾기', d: '내용 파일을 쓰고, 틀린 곳이 0개가 될 때까지 고친다.', see: 'bp_check'},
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
    {f: 'v_bpmn', id: 'vb_u1', t: 'bactor', n: '부탁하는 사람', sub: '말로 시키고 완성된 보드를 본다', d: '보드를 만들어 달라고 말하고, 다 되면 둘러보고 발표하는 사람.', row: 1, col: 0, see: 'ba_builder'},
    {f: 'v_bpmn', id: 'vb_u2', t: 'bactor', n: '그리는 AI', sub: '코드를 읽고 적고 확인한다', d: '절차서를 따라 코드를 읽고 보드 내용을 쓰고 고치는 Claude.', row: 1, col: 2, see: 'ba_agent'},
    {f: 'v_bpmn', id: 'vb_u3', t: 'bactor', n: '처음 보는 사람', sub: '5초 안에 알아보는지 본다', d: '보드를 처음 열어 무엇인지 알아보는 평가자 · 새 팀원.', row: 1, col: 4, see: 'ba_viewer'},

    // 띠 3: BPMN 핵심 차례 (row: 3)
    {f: 'v_bpmn', id: 'vb_start', t: 'bevent', n: '설치하고 말한다', sub: '두 줄 설치 · 말 한마디', d: '플러그인을 설치하고 "보드 만들어 줘"라고 말하면 시작된다.', row: 3, col: 0, see: 'be_req'},
    {f: 'v_bpmn', id: 'vb_chain', t: 'bprocess', n: '처음부터 끝까지 다섯 걸음', row: 3, col: 1, span: 4, kids: ['vb_s1', 'vb_s2', 'vb_s3', 'vb_s4', 'vb_s5'], see: 'bpmn_loop',
     rep: {k: '하는 일 · 차례', dia: 'act_create', table: 'work', cols: ['걸음', '누가', '남는 것'],
      p: ['설치하고 말한 뒤부터 보드를 고쳐 쓰는 데까지 다섯 걸음입니다.', '보드는 한 번 만들고 끝나지 않습니다. 코드가 바뀌면 그림도 낡기 때문에, 마지막 걸음에 사람에게 보여 주기와 바뀐 칸만 고치기를 넣었습니다.', '고친 뒤에는 다시 점검을 거쳐 같은 자리에서 엽니다.'],
      rows: [
       ['볼 사람 정하고 앞면부터', '그리는 AI', '한 장 그림 · 차례 그림'],
       ['부품 · 길 · 데이터 모으기', '그리는 AI', '객체 지도 · 순서도 · 데이터 지도'],
       ['적고 틀린 곳 찾기', '그리는 AI · 틀린 곳 찾는 도구', '잘못 0개인 내용 파일'],
       ['웹이나 한 파일로 열기', '만드는 사람', '열리는 보드'],
       ['5초 시험 · 바뀐 칸만 고치기', '처음 보는 사람 · 그리는 AI', '고칠 곳과 "바뀜" 표시']
      ],
      src: [
       {t: '처음에는 앞면 두 장 + 객체 지도 + 데이터 지도 + 유즈케이스 2~3개로 시작하고, start는 한 장 그림으로 둔다.', at: '보드 그리는 절차서 · 새로 만들 때 5번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'},
       {t: '코드가 바뀌면 "보드 업데이트해줘"라고 한다.', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}
      ]}},
    {f: 'v_bpmn', id: 'vb_s1', t: 'bprocess', n: '볼 사람 정하고 앞면부터', d: '누가 볼지 한 줄로 정하고, 한 장 그림과 차례 그림을 쉬운 말로 먼저 그린다.', see: 'bp_front'},
    {f: 'v_bpmn', id: 'vb_s2', t: 'bprocess', n: '부품 · 길 · 데이터 모으기', d: '시작점부터 부품, 오가는 순서, 데이터가 놓이는 곳을 코드에서 찾는다.', see: 'bp_read'},
    {f: 'v_bpmn', id: 'vb_s3', t: 'bprocess', n: '적고 틀린 곳 찾기', d: '내용 파일을 쓰고, 틀린 곳이 0개가 될 때까지 고친다.', see: 'bp_check'},
    {f: 'v_bpmn', id: 'vb_s4', t: 'bprocess', n: '웹이나 한 파일로 열기', d: '엔진을 공용 주소에서 받아 열거나, 인터넷 없이 여는 한 파일로 묶는다.', see: 'bp_serve'},
    {f: 'v_bpmn', id: 'vb_s5', t: 'bprocess', n: '5초 시험 · 바뀐 칸만 고치기', d: '처음 보는 사람에게 5초 보여 보고, 코드가 바뀌면 그 칸만 고친다.', see: 'bp_sync'},

    // 띠 4: 사용자 인터페이스 경험 (row: 4)
    {f: 'v_bpmn', id: 'vb_ui1', t: 'aservice', n: '처음 온 사람 안내', sub: '무엇인지 알리고 설치 명령을 준다', d: '공개된 보드에 처음 들어온 사람에게 쓰는 법을 알려 준다.', s: 'done', row: 4, col: 0, see: 'ui_showcase'},
    {f: 'v_bpmn', id: 'vb_ui2', t: 'aservice', n: '차례로 따라가기', sub: '창을 하나씩 짚어 준다', d: '길을 잃지 않게 아래 단추로 창을 차례대로 보여 준다.', s: 'done', row: 4, col: 2, see: 'ui_tour_cta'},
    {f: 'v_bpmn', id: 'vb_ui3', t: 'aservice', n: '앞면 · 뒷면 바꾸기와 발표', sub: '볼 사람에 맞춰 바꾼다', d: '앞면과 뒷면을 바꾸거나, 발표할 때 창을 한 장씩 넘긴다.', s: 'done', row: 4, col: 4, see: 'ui_pres'},

    // 띠 5: 받쳐 주는 인프라 (row: 5)
    {f: 'v_bpmn', id: 'vb_in1', t: 'tservice', n: '스킬이 저절로 새로워진다', sub: '두 줄 설치 · 자동 업데이트', d: '플러그인 마켓에 올려 두어 새 판이 나오면 저절로 받는다.', row: 5, col: 1, see: 'node_cdn',
     rep: {k: '받쳐 주는 것 · 저절로', table: 'place',
      p: ['절차서와 틀린 곳 찾는 도구가 새로 나왔을 때 내 컴퓨터의 것도 새로워지게 하는 길입니다.', '절차서가 낡으면 새 엔진이 그릴 수 있는 것을 AI가 모릅니다. 그래서 Claude Code의 플러그인으로 내보내고, 저장소에 올릴 때마다 새 판으로 치게 했습니다.', '자동 업데이트는 처음 한 번 사람이 켜야 합니다. 끈 채로 두면 명령으로 직접 받습니다.'],
      rows: [
       ['무엇이 새로워지나', ['절차서', '틀린 곳 찾는 도구 · 묶는 도구', '코드를 고치면 알려 주는 훅']],
       ['켜는 법', '/plugin → Marketplaces → archi-board → Enable auto-update'],
       ['손으로 받기', '/plugin marketplace update archi-board 다음 /reload-plugins'],
       ['엔진은', '따로 움직인다 — 보드를 열 때마다 공용 주소에서 받는다']
      ],
      src: {t: '다른 사람의 마켓플레이스는 기본이 꺼짐이다.', at: 'README · 업데이트가 저절로 되는 두 곳', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#업데이트가-저절로-되는-두-곳'}}},
    {f: 'v_bpmn', id: 'vb_in2', t: 'tservice', n: '틀린 곳 찾기 · 다시 꺼내 보기', sub: '열지 않고도 잘못을 찾는다', d: '도구로 틀린 곳을 찾고, 묶었다 꺼낸 내용이 처음과 같은지 맞춰 본다.', row: 5, col: 2, see: 'ac_check'},
    {f: 'v_bpmn', id: 'vb_in3', t: 'tservice', n: '엔진을 나눠 주는 곳 · 묶기', sub: '온라인은 늘 새것 · 오프라인은 한 파일', d: '공용 주소에서 엔진을 받아 그리고, 인터넷이 없으면 한 파일로 연다.', row: 5, col: 3, see: 'ac_engine',
     rep: {k: '받쳐 주는 것 · 엔진을 받는 길', table: 'place', cols: ['견주는 것', '온라인', '오프라인'],
      p: ['보드가 엔진을 얻는 두 방법입니다. 인터넷이 있으면 공용 주소에서 받고, 없으면 파일 안에 넣어 둔 엔진을 씁니다.', '공용 주소만 쓰면 인터넷이 없는 발표장에서 보드가 열리지 않습니다. 파일에 넣기만 하면 새 엔진을 받지 못합니다. 그래서 둘 다 두고 쓰는 곳에 따라 고릅니다.'],
      rows: [
       ['엔진이 있는 곳', '공용 주소', '묶은 파일 안'],
       ['여는 파일', 'index.html과 내용 파일', 'board.single.html 하나'],
       ['새 엔진이 나오면', '저절로 바뀐다', '다시 묶는다'],
       ['알맞은 때', '평소에 볼 때', '인터넷이 없는 곳 · claude.ai에 올릴 때']
      ],
      src: {t: '엔진이 안에 들어 있으므로 저절로 바뀌지 않는다.', at: 'README · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#인터넷-없이--claudeai-아티팩트로'}}},

    // =========================================================================
    // 3. 앞면 창 3: v_method (모범사례와 방법론 한 장 그림) — 15개 상자, 쉬운 말
    // =========================================================================
    // 띠 0: 풀려는 문제 (row: 0)
    {f: 'v_method', id: 'vm_d1', t: 'driver', n: '문서는 금방 낡는다', sub: '코드는 날마다 바뀐다', d: '사람이 손으로 그린 그림은 바뀌는 코드를 따라가지 못한다.', row: 0, col: 0, see: 'dr_drift'},
    {f: 'v_method', id: 'vm_d2', t: 'driver', n: '보는 사람마다 아는 것이 다르다', sub: '상자만 늘어놓으면 못 알아본다', d: '개발자가 보는 그림은 기획자나 평가자에게 암호처럼 보인다.', row: 0, col: 1, see: 'dr_gap'},
    {f: 'v_method', id: 'vm_d3', t: 'driver', n: 'AI가 지어낸 그림과 점수', sub: '근거가 없으면 믿을 수 없다', d: 'AI가 코드에 없는 부품을 지어내거나 기준 없이 점수를 매길 수 있다.', row: 0, col: 2, see: 'pr_fact',
     rep: {k: '풀려는 문제 · 까닭', table: 'why',
      p: ['AI에게 그림을 맡기면 코드에 없는 부품을 그럴듯하게 그리거나, 기준 없이 점수를 매길 수 있습니다.', '겉모습은 맞는 그림과 똑같아서 보는 사람이 가려내기 어렵습니다. 그래서 확인한 것만 적고, 매긴 값에는 기준과 근거를 꼭 붙이게 했습니다.'],
      rows: [
       ['불편했던 것', '지어낸 그림과 진짜 그림이 겉으로는 똑같다'],
       ['그래서 정한 것', ['코드에 있는 것만 적는다', '기준을 먼저 쓰고 값마다 근거를 단다']],
       ['지켜지는 곳', ['근거가 빠진 값에 나오는 경고', '차트 옆의 기준과 근거']]
      ],
      src: {t: '같은 코드를 보고 점수가 달라지지 않도록 값의 기준(rubric)을 먼저 쓰고, 값마다 근거(basis)를 단다.', at: 'README · 판단 · 차트', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#판단--차트'}}},
    {f: 'v_method', id: 'vm_g1', t: 'goal', n: '누구나 믿고 읽는 보드', sub: '맞고 · 읽기 쉽고 · 고치기 쉽다', d: '코드에 있는 것만 담으면서, 처음 보는 사람과 개발자 모두에게 쓸모 있게.', row: 0, col: 3, see: 'g_oneword'},

    // 띠 0.5: 적용한 표준과 방법론 (row: 0.5)
    {f: 'v_method', id: 'vm_m1', t: 'capability', n: '층으로 나눠 그린다', sub: '왜 · 누가 · 프로그램 · 바탕 기술', d: '왜 만드는지부터 무엇이 받쳐 주는지까지 층마다 나눈다. 표준 이름은 ArchiMate다.', row: 0.5, col: 0, see: 'arch_4tier',
     rep: {k: '그리는 방법', table: 'layer', cols: ['층', '무엇이 들어가나'],
      p: ['왜 만드는지, 누가 쓰는지, 어떤 프로그램이 하는지, 무엇 위에서 도는지를 층으로 나눠 그리는 방법입니다.', '한데 섞어 그리면 사람의 일과 기계의 일이 구분되지 않습니다. 층을 나누면 위에서 아래로 읽으면서 "이 일은 무엇이 받쳐 주나"를 따라갈 수 있습니다.', '이렇게 층으로 그리는 국제 표준의 이름이 ArchiMate(아키메이트)입니다. 상자와 선의 종류를 여기서 가져왔습니다.'],
      rows: [
       ['동기', '왜 만드나: 문제 · 목표 · 원칙 · 요구'],
       ['전략', '무엇을 할 수 있나: 능력 · 자원'],
       ['업무', '누가 무엇을 하나: 사람 · 일 · 사건'],
       ['프로그램', '무엇이 그 일을 하나: 부품 · 화면 · 데이터'],
       ['기술', '어디서 도나: 컴퓨터 · 주소 · 파일'],
       ['이행', '어떤 순서로 만드나: 단계 · 일 묶음']
      ],
      src: {t: '동기 · 전략 · 업무 · 프로그램 · 기술 · 이행 층으로 나눈 상자와 선.', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_method', id: 'vm_m2', t: 'capability', n: '차례로 이어 그린다', sub: '시작 · 걸음 · 누가 하나', d: '가만히 있는 그림으로는 안 보이는 순서와 갈래를 그린다. 표준 이름은 BPMN과 순서도다.', row: 0.5, col: 1, see: 'bpmn_loop',
     rep: {k: '그리는 방법', table: 'work', cols: ['그림', '보여 주는 것'],
      p: ['일이 벌어지는 순서를 이어 그리는 방법입니다. 시작, 걸음, 갈림길, 끝을 차례대로 놓습니다.', '무엇이 있는지만 그린 그림으로는 무엇이 먼저인지 알 수 없습니다. 그래서 앞면에는 걸음을 한 줄로 잇고, 뒷면에는 누가 누구에게 무엇을 보내는지 칸마다 적습니다.', '업무 순서를 그리는 표준으로는 BPMN이 있습니다. 여기서는 그 기호를 그대로 옮기지 않고, 시작 사건에서 걸음으로 이어 가는 방식을 씁니다.'],
      rows: [
       ['차례 그림', '시작 하나에서 걸음을 왼쪽 → 오른쪽으로'],
       ['절차 순서도', '갈림길 · 하지 말 것 · 끝'],
       ['유즈케이스 순서도', '사람과 부품 사이에 오가는 차례'],
       ['유저 스토리', '그 차례를 누가 · 왜 · 어떤 장면으로']
      ],
      src: {t: '시작 사건 하나에서 틀 안의 단계를 왼쪽 → 오른쪽으로. 아래 띠는 그 단계를 돕는 프로그램', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'v_method', id: 'vm_m3', t: 'capability', n: '코드에서 찾아 그린다', sub: '시작점 → 오가는 길 → 데이터', d: '코드에 정말 있는 것만 그리고, 아직 없는 것은 점선으로 나눈다.', row: 0.5, col: 2, see: 'ac_skill',
     rep: {k: '그리는 방법', table: 'work', cols: ['차례', '찾는 것', '나오는 그림'],
      p: ['이미 있는 코드를 읽어 거꾸로 설계 그림을 얻는 방법입니다.', '설계 그림이 없거나 코드와 달라져 있으면 그림부터 믿고 시작할 수 없습니다. 그래서 프로그램이 시작되는 곳을 찾고, 부르는 곳을 따라가고, 저장하는 곳을 찾는 차례로 읽습니다.', '이런 일을 역공학(만든 것을 보고 설계를 알아내기)이라고 부릅니다.'],
      rows: [
       ['1', '따로 도는 덩어리', '객체 지도'],
       ['2', '덩어리 사이를 넘는 부름', '순서도'],
       ['3', '저장하고 꺼내는 곳', '데이터 지도'],
       ['4', '목적 · 계획 (문서에 있을 때만)', '층으로 나눈 그림']
      ],
      src: {t: '함수 호출을 따라가며 부품 사이를 넘는 곳만 칸으로 적는다.', at: '코드 읽는 법 · 순서', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md#순서--작은-것부터'}}},
    {f: 'v_method', id: 'vm_m4', t: 'capability', n: '기준과 근거를 함께 적는다', sub: '셀 수 있는 것은 저절로 센다', d: '매긴 값마다 기준표와 파일 근거를 남겨 누구나 다시 확인하게 한다.', row: 0.5, col: 3, see: 'ac_panel',
     rep: {k: '그리는 방법', table: 'work',
      p: ['위험한 정도처럼 코드가 숫자로 알려 주지 않는 값을 적는 방법입니다.', '느낌으로 3점을 주면 다른 사람이 확인할 수 없습니다. 그래서 "1은 무엇, 3은 무엇"을 먼저 문장으로 쓰고, 값을 매긴 뒤, 근거 파일을 붙입니다.', '이어진 선의 수처럼 셀 수 있는 것은 매기지 않고 보드를 열 때마다 엔진이 셉니다.'],
      rows: [
       ['먼저', '값의 기준을 문장으로 쓴다'],
       ['다음', '기준에 맞춰 값을 매긴다'],
       ['그리고', '값마다 근거 파일이나 까닭을 단다'],
       ['근거가 없으면', '그 칸은 비운다. 점검이 경고한다'],
       ['지금 이 보드', '차트 셋이 모두 저절로 센 값이다']
      ],
      src: {t: '셀 수 있는 것은 센다.', at: '코드 읽는 법 · 판단 값 쓰는 법', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md#판단-값-insights-쓰는-법'}}},

    // 띠 2: UI · UX 모범사례 (row: 2)
    {f: 'v_method', id: 'vm_u1', t: 'bservice', n: '앞면과 뒷면', sub: '쉬운 말 ↔ 자세한 코드', d: '위쪽 단추 하나로 볼 사람에 맞는 쪽으로 바꾼다.', row: 2, col: 0, see: 'cap_dualview'},
    {f: 'v_method', id: 'vm_u2', t: 'bservice', n: '멀리선 제목만, 누르면 이어진 것만', sub: '한 번에 볼 만큼만 보인다', d: '멀리서는 큰 제목이 보이고, 상자를 누르면 이어진 것만 밝게 남는다.', row: 2, col: 1, see: 'ac_canvas',
     rep: {k: '보는 방법', dia: 'st_follow', table: 'screen',
      p: ['거리와 누름에 따라 보이는 양이 달라지는 방법입니다. 멀리서는 창 제목만 크게 보이고, 가까이 가면 상자와 선이 보입니다.', '상자 이백 개를 한 번에 다 보여 주면 아무것도 안 보입니다. 그래서 상자를 누르면 그 상자와 이어진 것만 밝게 남기고 나머지는 흐리게 합니다.', '빈 곳을 누르거나 Esc를 누르면 원래대로 돌아옵니다.'],
      rows: [
       ['보이는 것', ['멀리: 창 제목', '가까이: 상자 · 선 · 설명 한 줄']],
       ['누르면 되는 것', ['상자: 이어진 것만 밝게 + 설명 칸', '빈 곳 · Esc: 원래대로', 'Ctrl(⌘) + 휠: 키우고 줄이기']],
       ['어느 파일', ['engine/v1/board.js — select · focusOn · clearFocus']]
      ],
      src: {t: '끌어서 이동 · Ctrl/⌘ + 휠 확대 · 상자를 누르면 상세 설명', at: '그림을 그려 주는 엔진 · 화면 아래 안내', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'v_method', id: 'vm_u3', t: 'bservice', n: '처음 온 사람도 바로 쓴다', sub: '쓰는 법 · 설치 명령 · 작은 예시', d: '링크를 열면 무엇인지 알고 바로 해 볼 수 있다.', s: 'done', row: 2, col: 2, see: 'ui_showcase'},
    {f: 'v_method', id: 'vm_u4', t: 'bservice', n: '발표할 때는 한 장씩', sub: '다른 단추는 숨긴다', d: '복잡한 도구를 숨기고 지금 창만 크게 보여 준다.', s: 'done', row: 2, col: 3, see: 'ui_pres'},

    // 띠 3: 품질 보증 차례 (row: 3)
    {f: 'v_method', id: 'vm_q', t: 'bprocess', n: '내보내기 전 세 번 확인', row: 3, col: 0, span: 4, kids: ['vm_q1', 'vm_q2', 'vm_q3'], see: 'ac_check',
     rep: {k: '내보내기 전 · 확인', table: 'check', cols: ['확인', '누가', '지금'],
      p: ['보드를 다른 사람에게 보이기 전에 거치는 세 가지 확인입니다.', '프로그램이 잘 찾는 것과 사람만 아는 것이 다릅니다. 끊긴 선은 프로그램이 찾고, 처음 보는 사람이 알아보는지는 사람이 봅니다. 그래서 둘을 다 둡니다.', '앞의 둘은 저장소에 올릴 때마다 저절로 돕니다. 점검이 초록이어야 main에 병합되고, main에 들어가야 공개 주소에 나갑니다.'],
      rows: [
       ['틀린 칸 · 어려운 말 찾기', '틀린 곳 찾는 도구', '올릴 때마다 저절로'],
       ['묶었다 꺼내도 그대로인지', '자동 점검', '올릴 때마다 저절로'],
       ['5초 시험', '사람', '아직 해 본 기록이 없다']
      ],
      src: [
       {t: 'on: [push, pull_request]', at: '자동 점검 설정 · 도는 때', href: 'https://github.com/gamercross/archi-board/blob/main/.github/workflows/check.yml'},
       {t: '사람을 구할 수 없으면 사용자에게 이 시험을 부탁한다고 말한다(Claude가 대신 통과를 선언하지 않는다).', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}
      ]}},
    {f: 'v_method', id: 'vm_q1', t: 'bprocess', n: '틀린 칸 · 어려운 말 찾기', d: '없는 이름, 잘못 이은 선, 앞면에 들어간 코드 말과 긴 글을 저절로 찾는다.', see: 'ac_check'},
    {f: 'v_method', id: 'vm_q2', t: 'bprocess', n: '묶었다 꺼내도 그대로인지', d: '한 파일로 묶었다 다시 꺼낸 내용이 처음과 똑같은지 맞춰 본다.', see: 'ac_bundle',
     rep: {k: '내보내기 전 · 확인', table: 'work',
      p: ['한 파일로 묶은 보드에서 내용을 다시 꺼내고, 또 묶어서, 처음 묶은 파일과 똑같은지 맞춰 보는 확인입니다.', '묶는 동안 글자 하나라도 바뀌면, 나중에 꺼내 고칠 때 내용이 조금씩 망가집니다. 그래서 작은 메모 앱 보드로 이 왕복을 돌려 한 글자까지 견줍니다.'],
      rows: [
       ['누가', '자동 점검'],
       ['받는 것', '작은 메모 앱 보드'],
       ['하는 일', '묶기 → 꺼내기 → 점검 → 다시 묶기'],
       ['넘기는 것', '처음 묶은 것과 똑같다는 결과'],
       ['잘못되면', '한 글자라도 다르면 점검이 실패하고, 초록이 될 때까지 main에 병합되지 않는다']
      ],
      src: {t: 'cmp /tmp/memo.single.html /tmp/rt.single.html', at: '자동 점검 설정 · 견주는 줄', href: 'https://github.com/gamercross/archi-board/blob/main/.github/workflows/check.yml'}}},
    {f: 'v_method', id: 'vm_q3', t: 'bprocess', n: '사람이 하는 5초 시험', d: '처음 보는 사람에게 5초 보여 주고 무엇인지 말할 수 있는지 본다.', see: 'ba_viewer',
     rep: {k: '내보내기 전 · 확인', table: 'check',
      p: ['처음 보는 사람 한 명에게 보드를 5초 보여 주고, 화면을 가린 뒤 두 가지를 묻는 시험입니다.', '선이 안 끊겼는지는 프로그램이 알지만, 사람이 알아보는지는 물어봐야 압니다. 만든 사람은 이미 알고 있어서 스스로 시험할 수 없습니다.', '이 보드로 해 본 기록은 아직 없습니다. 통과는 사람이 정합니다.'],
      rows: [
       ['묻는 것', ['이게 무엇이고, 누구를 돕나요?', '쓰는 사람은 어떤 차례로 쓰나요?']],
       ['통과', '둘 다 자기 말로 답한다'],
       ['막히면', '그 질문에 답하는 상자부터 고친다'],
       ['한 날 · 결과', '아직']
      ],
      src: {t: '막힌 곳은 그 질문에 답하는 그림이 없거나 말이 어려운 것이다 — 그 상자부터 고친다.', at: '앞면 만드는 법 · 5초 시험', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#5-5초-시험--다-됐는지'}}},

    // =========================================================================
    // 4. 뒷면 창: bpmn_loop (메인 흐름 · BPMN 순환 고리, layout: 'ring')
    // =========================================================================
    {f: 'bpmn_loop', id: 'ba_agent', t: 'bactor', n: '그리는 AI', d: '절차서를 따라 코드를 읽고 보드를 만들고 고치는 Claude.', s: 'done', c: 'skills/archi-board/SKILL.md',
     rep: {k: '사람 · 액터', of: ['ba_agent', 'va_u_agent', 'vb_u2'],
      p: ['사람의 말을 듣고 실제로 보드를 쓰는 AI(Claude)입니다. 사람이 시키고 AI가 그리므로, 보드에서는 사람처럼 일하는 쪽에 둡니다.', '아무 규칙 없이 시키면 그릴 때마다 꼴이 달라집니다. 그래서 절차서를 먼저 읽고 그 차례대로 앞면, 코드 읽기, 적기, 점검을 합니다.', '쓰는 파일은 보드 내용 파일 하나이고, 프로젝트 코드는 읽기만 합니다.'],
      rows: [
       ['받는 것', ['사람의 말', '프로젝트 코드와 문서', '절차서']],
       ['넘기는 것', '점검에서 잘못 0개인 보드와, 남은 경고'],
       ['하지 않는 것', ['코드에 없는 것을 적기', '키 · 비밀번호 · 사람 이름 적기', '5초 시험의 통과를 대신 정하기']]
      ],
      src: {t: '내용 — 스킬이 쓰고 고치는 파일은 이것 하나', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'bpmn_loop', id: 'bp_front', t: 'bprocess', n: '1. 청중 정의 · 앞면 설계', d: '누가 보는지 정의하고 네 질문에 답하는 앞면(한 장 그림 · 차례 그림)을 쉬운 말로 먼저 구성한다.', s: 'done', c: 'skills/archi-board/references/audience.md',
     rep: {k: '하는 일 · 첫 걸음', table: 'work',
      p: ['누가 볼지 한 줄로 정하고, 처음 보는 사람이 볼 그림을 먼저 그리는 걸음입니다.', '부품 지도부터 그리면 만드는 사람만 알아보는 보드가 됩니다. 그래서 "이게 뭐지, 누구를 돕지, 어떤 차례로 쓰지, 무엇이 받쳐 주지" 네 질문에 답하는 그림부터 그립니다.', '그림은 두 장이 기본입니다. 위에서 아래로 읽는 한 장 그림과, 왼쪽에서 오른쪽으로 읽는 차례 그림입니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', ['누가 볼지', 'README · 기획 문서 · 화면 글']],
       ['하는 일', '네 질문의 답을 찾아 쉬운 말로 상자를 놓는다'],
       ['넘기는 것', '앞면 두 장'],
       ['잘못되면', ['답이 없는 질문이 있으면 그림이 모자란 것이다', '상자가 25개를 넘으면 그림을 둘로 나눈다']]
      ],
      src: {t: '그림 하나가 질문 하나에 답한다. 답이 없는 질문이 있으면 그림이 모자란 것이다.', at: '앞면 만드는 법 · 처음 보는 사람이 묻는 네 가지', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#1-먼저--처음-보는-사람이-묻는-네-가지'}}},
    {f: 'bpmn_loop', id: 'bp_read', t: 'bprocess', n: '2. 코드 역공학 · 사실 수집', d: '진입점부터 부품 목록 → 유즈케이스 순서도 → 데이터 저장소 순서로 코드에 있는 사실만 수집한다.', s: 'done', c: 'skills/archi-board/references/reading-code.md',
     rep: {k: '하는 일 · 둘째 걸음', table: 'work',
      p: ['코드를 열어 보드에 적을 사실을 모으는 걸음입니다.', '큰 코드를 아무 데서나 읽으면 빠지는 것이 생깁니다. 그래서 프로그램이 시작되는 곳에서 출발해 부품, 부품 사이를 오가는 길, 데이터가 놓이는 곳 차례로 읽습니다.', '코드는 읽기만 하고 고치지 않습니다. 확인하지 못한 것은 빈칸으로 둡니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '프로젝트 코드와 문서'],
       ['하는 일', ['시작되는 곳에서 부품을 찾는다', '부르는 곳을 따라가 순서를 적는다', '저장하는 곳을 찾아 데이터를 적는다']],
       ['넘기는 것', '부품 목록 · 순서도 · 데이터 목록'],
       ['잘못되면', '모르는 칸은 비운다. 큰 저장소는 폴더마다 나눠 읽는다']
      ],
      src: {t: '코드를 읽는다. 부품 → 오가는 길 → 데이터 → (있으면) 목적 · 계획 순서로, 코드에서 확인되는 것만 모은다.', at: 'README · 어떻게 동작하나 1번', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},
    {f: 'bpmn_loop', id: 'bp_write', t: 'bprocess', n: '3. 데이터 합성 · 채점', d: 'board-data.js를 쓴다 — 상자 · 지도 · 판단 차트.', s: 'done', c: 'skills/archi-board/references/data-format.md',
     rep: {k: '하는 일 · 셋째 걸음', table: 'work',
      p: ['모은 사실을 보드 내용 파일 하나에 적는 걸음입니다. 창, 상자, 선, 순서도, 데이터가 모두 이 파일에 들어갑니다.', '화면을 그리는 일까지 AI가 하면 보드마다 꼴이 달라집니다. 그래서 AI는 내용만 적고, 그리는 일은 엔진이 맡습니다.', '위험한 정도 같은 값을 매길 때는 기준을 먼저 쓰고, 값마다 근거를 답니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '앞면 그림과 코드에서 모은 사실'],
       ['하는 일', '정해진 꼴대로 칸을 채운다'],
       ['넘기는 것', '보드 내용 파일(board-data.js)'],
       ['잘못되면', '꼴이 틀리면 다음 걸음의 점검이 찾아낸다']
      ],
      src: {t: '데이터 파일은 window.BOARD = { … } 하나만 둔다. 엔진은 고치지 않는다 — 보드를 바꾸려면 이 파일만 고친다.', at: '내용 파일 형식 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md'}}},
    {f: 'bpmn_loop', id: 'bp_check', t: 'bprocess', n: '4. 적은 내용 점검', d: 'check.mjs를 실행해 ID 누락, 스키마 오류, 순환 그래프, 앞면 코드 용어 경고를 교정한다.', s: 'done', c: 'skills/archi-board/scripts/check.mjs',
     rep: {k: '하는 일 · 점검', dia: 'act_create', table: 'work',
      p: ['적은 내용에 틀린 곳이 없는지 프로그램(틀린 곳 찾는 도구)으로 확인하는 걸음입니다.', '상자 이름 하나만 잘못 적어도 선이 끊기는데, 눈으로는 잘 안 보입니다. 그래서 보드를 열기 전에 틀린 곳 찾는 도구가 빠진 칸과 끊긴 선을 찾습니다.', '결과는 둘로 나뉩니다. "잘못"은 반드시 고치고, "경고"는 사람에게 알려 고칠지 정하게 합니다.'],
      rows: [
       ['누가', '그리는 AI가 틀린 곳 찾는 도구를 돌린다'],
       ['받는 것', '보드 내용 파일'],
       ['하는 일', ['없는 것을 가리키는 선 · 겹친 이름을 찾는다', '앞면의 어려운 말 · 긴 글을 찾는다']],
       ['넘기는 것', '잘못과 경고의 목록'],
       ['잘못되면', '잘못이 하나라도 있으면 고치고 다시 점검한다. 0개가 될 때까지 되풀이한다']
      ],
      src: {t: '잘못이 있으면 줄마다 하나씩 쓰고 1로 끝난다. 경고(빈 설명 등)는 끝을 막지 않는다.', at: '틀린 곳 찾는 도구 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/check.mjs'}}},
    {f: 'bpmn_loop', id: 'bp_serve', t: 'bprocess', n: '5. 엔진 렌더링 · 5초 시험', d: '브라우저로 열거나 한 파일로 묶어 열고, 5초 시험을 본다.', s: 'done', c: 'engine/v1/board.js',
     rep: {k: '하는 일 · 열기', table: 'work',
      p: ['만든 보드를 브라우저로 여는 걸음입니다. 보드 폴더의 index.html을 열면 그림을 그려 주는 엔진이 내용 파일을 읽어 그립니다.', '그림이 떴다고 끝이 아닙니다. 처음 보는 사람이 정말 알아보는지는 프로그램이 알 수 없어서, 사람에게 5초 시험을 부탁합니다.', '인터넷이 없는 곳에서는 엔진까지 넣은 한 파일로 묶어 엽니다.'],
      rows: [
       ['누가', '만드는 사람'],
       ['받는 것', '점검을 통과한 내용 파일'],
       ['하는 일', '브라우저로 열고 처음 보는 사람에게 보여 준다'],
       ['넘기는 것', '화면에 뜬 보드'],
       ['잘못되면', '인터넷이 없어 엔진을 못 받으면 한 파일로 묶어 연다']
      ],
      src: {t: '보여 준다. <자리>/index.html을 브라우저로 열라고 안내한다(맥: open, 윈도우: start). 인터넷이 있어야 엔진을 받는다.', at: '보드 그리는 절차서 · 새로 만들 때 7번', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md#새로-만들-때'}}},
    {f: 'bpmn_loop', id: 'bp_sync', t: 'bprocess', n: '6. 코드 변경 시 증분 갱신', d: '코드가 바뀌면 전체를 다시 쓰지 않고 변경된 부품·데이터·앞면 칸만 찾아 근거와 함께 고친다.', s: 'done', c: 'skills/archi-board/SKILL.md',
     rep: {k: '하는 일 · 고치기', table: 'work',
      p: ['코드나 요구가 바뀌었을 때 보드를 따라 고치는 걸음입니다.', '처음부터 다시 만들면 오래 걸리고, 사람이 다듬은 글까지 사라집니다. 그래서 바뀐 부품 · 데이터 · 순서만 다시 읽어 그 칸만 고칩니다.', '고친 상자에는 "바뀜" 표시를 달아, 사람이 어디가 바뀌었는지 찾지 않아도 되게 합니다.'],
      rows: [
       ['누가', '그리는 AI'],
       ['받는 것', '바뀐 코드나 요구'],
       ['하는 일', ['바뀐 곳만 다시 읽는다', '그 칸을 고치고 "바뀜"을 단다', '다시 점검한다']],
       ['넘기는 것', '고친 내용 파일과 바뀐 곳의 목록'],
       ['잘못되면', '기능이 바뀌었는데 앞면을 안 고치면 처음 보는 사람이 옛 그림을 본다']
      ],
      src: {t: '바뀐 부품 · 데이터 · 순서만 다시 읽어 그 칸만 고친다.', at: 'README · 어떻게 동작하나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#어떻게-동작하나'}}},

    // =========================================================================
    // 5. 뒷면 창: arch_4tier (ArchiMate 4계층 상세 아키텍처, layout: 'rows')
    // =========================================================================
    // [동기 층 - mot]
    {f: 'arch_4tier', id: 'dr_drift', t: 'driver', n: '수동 아키텍처 문서의 노후화', d: '코드 변경 속도를 수기 문서가 따라잡지 못해 설계도와 실제 코드가 괴리됨.', c: 'README.md',
     rep: {k: '풀려는 문제 · 까닭', table: 'why',
      p: ['손으로 쓴 구조 설명은 코드가 바뀌는 만큼 빨리 낡습니다.', '낡은 그림은 없는 것보다 나쁠 수 있습니다. 보는 사람이 지금은 없는 부품을 찾게 되기 때문입니다.', '그래서 근거가 되는 파일을 상자에 적어 두고, 그 파일을 고치면 "보드도 다시 보라"고 알리게 했습니다. 고칠 때는 바뀐 칸만 다시 읽습니다.'],
      rows: [
       ['불편했던 것', '코드가 바뀌면 손으로 쓴 설명은 뒤처진다'],
       ['그래서 정한 것', ['상자에 근거 파일을 적는다', '바뀐 칸만 고치고 "바뀜"을 단다']],
       ['지켜지는 곳', ['고치기 순서도', '코드를 고치면 알려 주는 훅']]
      ],
      src: {t: '"보드도 다시 보라"는 짧은 메모를 Claude에게 남긴다. 사람 대신 바뀜을 알아채는 몫이다.', at: '훅 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/scripts/board-hook.mjs'}}},
    {f: 'arch_4tier', id: 'dr_gap', t: 'driver', n: '엔지니어와 비개발자의 소통 장벽', d: '개발자 중심 다이어그램은 기획자·평가자·외부 사용자에게 진입 장벽이 높음.', c: 'skills/archi-board/references/audience.md',
     rep: {k: '풀려는 문제 · 까닭', table: 'why',
      p: ['같은 그림을 봐도 사람마다 아는 것이 다릅니다. 개발자에게는 당연한 이름이 처음 보는 사람에게는 암호입니다.', '한 그림으로 둘을 모두 만족시키려 하면 둘 다 불편합니다. 그래서 쉬운 말로 된 앞면과, 파일 자리까지 나오는 뒷면으로 나눴습니다.'],
      rows: [
       ['불편했던 것', '부품 지도부터 보면 처음 보는 사람은 길을 잃는다'],
       ['그래서 정한 것', ['앞면과 뒷면으로 나눈다', '앞면 이름에는 파일 · 번호 · 함수 이름을 쓰지 않는다']],
       ['지켜지는 곳', ['위 띠의 전환 단추', '앞면 이름에 코드 말이 있으면 나오는 경고']]
      ],
      src: {t: '점검(check.mjs)이 이름에 주소 · 파일 · 번호 · 함수처럼 보이는 말이 있으면 경고한다.', at: '앞면 만드는 법 · 쉬운 말', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md#3-쉬운-말'}}},
    {f: 'arch_4tier', id: 'g_oneword', t: 'goal', n: '자연어 한마디로 살아있는 보드 생성', d: '"아키텍처 보드 만들어줘" 한마디로 앞뒷면을 갖춘 무한 보드 생성 및 유지.', c: 'README.md',
     rep: {k: '까닭 · 목표', dia: 'uc_all', table: 'why',
      p: ['프로젝트 폴더에서 "보드 만들어 줘"라고 말하면 구조를 그린 보드 한 장이 생기게 하는 것이 이 도구의 목표입니다.', '구조를 설명하는 문서를 따로 쓰면 품이 들고, 코드가 바뀔 때마다 다시 써야 합니다. 그래서 Claude가 코드를 읽어 내용을 적고, 사람은 말하고 확인만 하게 했습니다.'],
      rows: [
       ['불편했던 것', '구조를 설명하는 문서를 따로 써야 했다'],
       ['그래서 정한 것', '말 한마디로 만들고, 코드가 바뀌면 바뀐 칸만 고친다'],
       ['지켜지는 곳', ['말 한마디에서 보드가 열리기까지 (차례 그림)', '만들기 · 고치기 · 꺼내기 순서도']]
      ],
      src: {t: '구조를 설명하는 문서를 따로 쓰지 않아도, "이 프로젝트 아키텍처 보드 만들어줘" 한마디로 브라우저에서 끌고 확대하며 볼 수 있는 지도가 생긴다.', at: 'README 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/README.md'}}},
    {f: 'arch_4tier', id: 'pr_dual', t: 'principle', n: '원칙 1 · 앞면(청중) 우선 설계', d: '부품 나열 전에 처음 보는 사람용 앞면(25상자 · 22자 이내 · 쉬운 말)부터 만든다.', c: 'skills/archi-board/references/audience.md',
     rep: {k: '지키는 것 · 원칙', table: 'why',
      p: ['처음 보는 사람이 첫 화면에서 5초 안에 무엇인지 알아보게 하자는 원칙입니다.', '부품부터 그려 놓으면 코드를 모르는 사람은 길을 잃습니다. 그래서 쉬운 말로 된 앞면을 먼저 만들고, 자세한 뒷면은 나중에 만듭니다.', '정말 5초 안에 알아보는지는 사람에게 보여 주고 물어야 압니다. 이 보드로 해 본 기록은 아직 없습니다.'],
      rows: [
       ['불편했던 것', '부품부터 그리면 처음 보는 사람이 첫 화면에서 길을 잃었다'],
       ['그래서 정한 것', ['앞면을 먼저 만든다', '한 장에 상자 25개 안쪽', '이름은 22자 안, 코드 이름은 쓰지 않는다']],
       ['지켜지는 곳', ['위 띠의 "처음 보는 사람 / 만드는 사람" 전환', '틀린 곳 찾는 도구가 상자 30개 · 이름 22자를 넘으면 경고한다']]
      ],
      src: {t: '부품부터 그리면 사용자 · 평가자는 첫 화면에서 길을 잃는다.', at: '보드 그리는 절차서 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/SKILL.md'}}},
    {f: 'arch_4tier', id: 'pr_fact', t: 'principle', n: '원칙 2 · 코드 사실주의 & 비밀 보호', d: '코드에 확인된 것만 적고, 추측 금지·비밀정보 배제·판단 값 근거(basis) 필수를 지킨다.', c: 'skills/archi-board/references/reading-code.md',
     rep: {k: '지키는 것 · 원칙', table: 'why',
      p: ['보드에는 코드에서 확인한 것만 적는다는 원칙입니다.', 'AI가 그럴듯하게 지어내면 보드를 믿을 수 없습니다. 그래서 모르는 칸은 비우고, 아직 없는 기능은 "없음"이나 "후보"로 표시합니다.', '위험한 정도처럼 사람이나 AI가 매긴 값에는 기준과 근거 파일을 함께 적습니다.'],
      rows: [
       ['불편했던 것', '코드에 없는 것이 그림에 섞이면 믿을 수 없다'],
       ['그래서 정한 것', ['모르면 비운다', '아직 없는 것은 점선으로', '매긴 값에는 기준과 근거']],
       ['지켜지는 곳', ['상자의 상태 표시(일부 · 아직 · 후보)', '순서도의 "금지 · 코드에 없는 것"', '과목 대응표의 "아직" 칸']]
      ],
      src: {t: '추측으로 칸을 채우지 않는다 — 모르면 비운다.', at: '코드 읽는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/reading-code.md'}}},
    {f: 'arch_4tier', id: 'pr_immut', t: 'principle', n: '원칙 3 · 엔진 불변 & 하위 호환', d: '프로젝트에 엔진을 복사해 고치지 않으며, v1 스키마는 필드 추가만 허용한다.', c: 'README.md',
     rep: {k: '지키는 것 · 원칙', table: 'why',
      p: ['엔진은 프로젝트에 복사해 고치지 않고, 이미 쓰는 칸의 뜻은 바꾸지 않는다는 원칙입니다.', '엔진을 모든 보드가 함께 쓰기 때문에, 칸 하나의 뜻을 바꾸면 이미 만든 보드가 한꺼번에 깨집니다. 새 기능은 새 칸으로만 더합니다.'],
      rows: [
       ['불편했던 것', '엔진을 고치면 이미 만든 보드가 깨질 수 있다'],
       ['그래서 정한 것', ['v1 안에서는 칸을 더하기만 한다', '깨는 바꿈은 v2로 따로 낸다']],
       ['지켜지는 곳', ['순서도의 "금지 · 엔진 파일 고치기"', '올릴 때마다 보드 둘을 점검']]
      ],
      src: {t: 'v1 안에서는 칸을 더하기만 한다. 이미 있는 칸의 뜻을 바꾸거나 칸을 지우면 모든 사람의 보드가 깨진다.', at: 'README · 엔진을 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#엔진을-고칠-때-관리자'}}},

    // [전략 층 - str]
    {f: 'arch_4tier', id: 'cap_dualview', t: 'capability', n: '청중 적응형 이중 뷰포인트', d: '하나의 데이터(board-data.js)로 비전공자용 큰 그림과 개발자용 상세 지도를 동시에 제공.', c: 'engine/v1/board.js',
     rep: {k: '할 수 있는 것', table: 'why',
      p: ['같은 내용 파일 하나로 두 사람에게 다른 보드를 보여 주는 성질입니다.', '파일을 둘로 나누면 한쪽만 고쳐져 서로 다른 말을 하게 됩니다. 그래서 창마다 누가 볼 것인지만 적어 두고, 위 띠의 단추가 그에 맞는 창만 보여 줍니다.', '한 번 고른 쪽은 그 브라우저가 기억해서 다음에 열 때 같은 쪽이 나옵니다.'],
      rows: [
       ['불편했던 것', '개발자용 그림 하나로는 처음 보는 사람이 못 읽는다'],
       ['그래서 정한 것', ['창마다 보는 사람을 적는다', '앞면 상자는 뒷면의 자세한 칸으로 잇는다']],
       ['지켜지는 곳', ['위 띠의 "처음 보는 사람 / 만드는 사람"', '뒷면 창은 처음 보는 사람 쪽에서 숨는다']]
      ],
      src: {t: '처음 보는 사람 쪽에서는 \'view\' 창 · 그 창들끼리의 흐름 · 그 창만 비추는 따라가기만 보인다(엔진 1.2).', at: '내용 파일 형식 · frames', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md#frames--창'}}},
    {f: 'arch_4tier', id: 'cap_zeromaint', t: 'capability', n: 'CDN 기반 무중단 보드 진화', d: '엔진 업데이트만으로 이미 배포된 모든 프로젝트 보드의 UI와 기능이 자동 개선됨.', c: 'skills/archi-board/assets/board.html',
     rep: {k: '지키는 것 · 할 수 있는 것', table: 'why',
      p: ['이미 만든 보드가 다시 만들지 않아도 새 기능을 받는 성질입니다.', '엔진은 내용 파일을 읽어 화면에 그려 주는 프로그램입니다. 보드마다 복사해 두면 엔진을 고칠 때마다 보드를 하나씩 바꿔야 합니다.', '그래서 보드 틀은 엔진을 공용 주소에서 불러옵니다. 공용 주소의 엔진을 고치면, 그 보드를 다음에 열 때 새 엔진으로 그려집니다.'],
      rows: [
       ['불편했던 것', '새 기능이 나올 때마다 이미 만든 보드를 다시 만들어야 한다'],
       ['그래서 정한 것', ['엔진은 공용 주소 한 곳에만 둔다', 'v1 안에서는 칸을 더하기만 한다']],
       ['지켜지는 곳', ['보드 틀의 엔진 주소 두 줄', '한 파일로 묶은 보드는 예외 — 엔진이 안에 들어 있어 다시 묶어야 한다']]
      ],
      src: [
       {t: '엔진은 공용 주소에서 — v1 안에서 좋아지면 이 보드도 저절로 바뀐다. 이 두 줄은 고치지 않는다.', at: '보드 틀', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/assets/board.html'},
       {t: 'v1 안에서는 칸을 더하기만 한다.', at: 'README · 엔진을 고칠 때', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#엔진을-고칠-때-관리자'}
      ]}},
    {f: 'arch_4tier', id: 'cap_selfserve', t: 'capability', n: '외부 사용자 셀프 온보딩', d: '처음 방문한 외부 사용자가 쇼케이스와 가이드 투어로 즉시 스킬을 이해하고 도입하는 역량.', s: 'done', c: 'index.html',
     rep: {k: '할 수 있는 것', table: 'why',
      p: ['누가 옆에서 설명하지 않아도, 링크를 연 사람이 스스로 이해하고 써 볼 수 있는 성질입니다.', '도구를 알리려면 설치부터 시켜야 하는데, 무엇인지 모르면 설치하기가 망설여집니다. 그래서 설치하기 전에 보드를 보고, 스튜디오에서 내용을 고쳐 볼 수 있게 했습니다.'],
      rows: [
       ['불편했던 것', '처음 온 사람은 무엇인지도, 어떻게 쓰는지도 모른다'],
       ['그래서 정한 것', ['설치 없이 먼저 본다', '설치 명령은 눌러서 복사한다']],
       ['지켜지는 곳', ['공개 화면의 위 띠', '가이드의 쓰는 법 세 걸음', '스튜디오']]
      ],
      src: {t: '고치면 바로 바뀝니다', at: '공개 화면의 원본 · 스튜디오', href: 'https://github.com/gamercross/archi-board/blob/main/showcase/index.src.html'}}},

    // [업무 층 - bus : 1계층 유저층 & BPMN 이벤트/서비스]
    {f: 'arch_4tier', id: 'ba_viewer', t: 'bactor', n: '처음 보는 사람', d: '평가자 · 기획자 · 새 팀원. 앞면과 투어로 이해한다.', s: 'done', c: 'skills/archi-board/references/audience.md',
     rep: {k: '사람 · 액터', of: ['ba_viewer', 'vu_first', 'va_u_view'], dia: 'uc_all',
      p: ['보드를 처음 여는 사람입니다. 평가자, 기획자, 새로 온 팀원처럼 코드를 직접 읽지 않는 사람이 많습니다.', '이 사람이 첫 화면에서 길을 잃으면 나머지 그림이 아무리 자세해도 소용이 없습니다. 그래서 보드를 열면 이 사람에게 맞춘 앞면이 먼저 나옵니다.', '앞면 한 장 그림을 보고, 더 궁금하면 "흐름 따라가기"로 창을 차례대로 봅니다.'],
      rows: [
       ['막히는 때', '상자가 너무 많거나 이름이 코드 말일 때 — 틀린 곳 찾는 도구가 미리 경고한다']
      ],
      src: {t: '보드는 두 사람이 본다. 처음 보는 사람(사용자 · 평가자 · 새 팀원)과 만드는 사람(개발자)이다.', at: '앞면 만드는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md'}}},
    {f: 'arch_4tier', id: 'ba_builder', t: 'bactor', n: '만드는 사람', d: '개발자 · 관리자. 뒷면으로 코드를 고친다.', s: 'done', c: 'README.md',
     rep: {k: '사람 · 액터', of: ['ba_builder', 'vu_maker', 'va_u_build'], img: 'usecase-maker', cap: '유스케이스 다이어그램: 만드는 사람이 주 액터인 기능 둘',
      p: ['보드를 만들어 달라고 말하고, 만들어진 보드로 코드를 고치는 사람입니다.', '손으로 그리는 대신 말 한마디로 보드를 받고, 코드가 바뀌면 바뀐 칸만 고치고 싶어 합니다.', '보드에서는 뒷면을 주로 봅니다. 부품이 어느 파일에 있고 무엇과 이어졌는지, 하나를 바꾸면 어디를 다시 봐야 하는지가 거기 있습니다.'],
      rows: [
       ['하지 않는 것', '엔진 파일을 자기 프로젝트에 복사해 고치는 일 — 고치면 새 기능을 받지 못한다']
      ],
      src: [
       {t: '보드는 두 사람이 본다. 처음 보는 사람(사용자 · 평가자 · 새 팀원)과 만드는 사람(개발자)이다.', at: '앞면 만드는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md'},
       {t: '그다음 프로젝트 폴더에서 "이 프로젝트 아키텍처 보드 만들어줘"라고 말하면 된다.', at: 'README · 설치', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#설치--claude-code에서-두-줄'}
      ]}},
    {f: 'arch_4tier', id: 'be_req', t: 'bevent', n: '보드 생성 · 업데이트 · 번들 요청', d: '사용자가 에이전트에게 자연어로 보드 작업이나 단일 파일 묶기를 지시하는 BPMN 시작 사건.', s: 'done', c: 'skills/archi-board/SKILL.md',
     rep: {k: '시작', table: 'work',
      p: ['보드 작업은 사람이 한마디 할 때 시작됩니다. "아키텍처 보드 만들어줘", "보드 업데이트해줘", "보드 다시 묶어줘" 같은 말입니다.', '명령 이름을 외우게 하면 쓰지 않게 됩니다. 그래서 평소 말로 시키면 Claude가 알맞은 절차를 골라 시작하게 했습니다.', '처음 한 번은 플러그인을 설치해야 합니다. Claude Code에 두 줄을 붙여 넣으면 됩니다.'],
      rows: [
       ['누가', '만드는 사람'],
       ['받는 것', '하고 싶은 말 한마디'],
       ['하는 일', '새로 만들기 · 고치기 · 묶기 가운데 어느 것인지 가른다'],
       ['넘기는 것', '그리는 AI에게 할 일'],
       ['잘못되면', '플러그인이 없으면 먼저 두 줄로 설치한다']
      ],
      src: [
       {t: '"아키텍처 보드 만들어줘" · "구조를 한 장으로 그려줘"', at: 'README · 이렇게 말하면 쓰인다', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#이렇게-말하면-쓰인다'},
       {t: '/plugin install archi-board@archi-board', at: 'README · 설치', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#설치--claude-code에서-두-줄'}
      ]}},
    {f: 'arch_4tier', id: 'bs_understand', t: 'bservice', n: '5초 프로젝트 구조 파악 서비스', d: '누가 쓰나 · 받는 도움 · 하는 일 · 바탕 기술을 위에서 아래 띠로 즉시 전달하는 서비스.', s: 'done', c: 'skills/archi-board/references/audience.md',
     rep: {k: '받는 도움', dia: 'act_follow', table: 'work',
      p: ['보드를 연 사람이 무엇이고 누가 쓰고 어떤 차례인지 훑어 알게 해 주는 도움입니다.', '한 장 그림이 위에서 아래로 네 질문에 차례로 답합니다. 멈춰서 찾지 않아도 눈이 내려가는 순서가 곧 읽는 순서입니다.', '5초 안에 되는지 사람에게 재 본 기록은 아직 없습니다.'],
      rows: [
       ['누가', '위 띠 · 보드 화면'],
       ['받는 것', '보드 링크'],
       ['하는 일', '앞면 첫 창을 화면에 맞춰 보여 준다'],
       ['넘기는 것', '무엇 · 누구 · 차례 · 받쳐 주는 것'],
       ['잘못되면', '길을 잃으면 흐름 따라가기가 창을 차례로 짚는다']
      ],
      src: {t: '누가 쓰고 → 무엇을 받고 → 어떤 차례로 하고 → 무엇이 받쳐 주나를 위에서 아래로 띠 하나씩.', at: 'README · 무엇이 그려지나', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#무엇이-그려지나'}}},
    {f: 'arch_4tier', id: 'bs_audit', t: 'bservice', n: '아키텍처 · 데이터 · 위험도 감사', d: '부품별 책임, 데이터 수명 주기, 정량 위험도(열지도)를 근거와 함께 점검하는 서비스.', s: 'done', c: 'skills/archi-board/references/reading-code.md',
     rep: {k: '받는 도움', dia: 'act_impact', table: 'work',
      p: ['만드는 사람이 부품의 책임, 데이터가 남는 곳, 이어진 정도를 한자리에서 살펴보게 해 주는 도움입니다.', '고치기 전에 이것을 보면 어디까지 흔들리는지 미리 알 수 있습니다. 값에는 무엇을 셌는지가 함께 나옵니다.', '위험한 정도를 매긴 차트는 이 보드에 아직 없습니다. 지금 있는 것은 모두 센 값입니다.'],
      rows: [
       ['누가', '옆 칸'],
       ['받는 것', '누른 부품이나 데이터'],
       ['하는 일', '맡은 일 · 쓰는 곳 · 이어진 것을 모아 보여 준다'],
       ['넘기는 것', '고치기 전에 볼 목록'],
       ['잘못되면', '근거가 없는 값은 "근거 없음"으로 드러난다']
      ],
      src: {t: '엔진이 열지도 · 막대 · 흐름도로 그리고, 창 · 상자 · 객체 · 데이터 패널에서도 연결해 보여 준다.', at: 'README · 판단 · 차트', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#판단--차트'}}},

    // [프로그램 층 - app : 2계층 사용자 인터페이스(UI) & 3계층 기능(Function)]
    {f: 'arch_4tier', id: 'ac_shell', t: 'aiface', n: '위쪽 띠', d: '머리글 · 앞면/뒷면 전환 · 창 바로가기.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ac_canvas', t: 'aiface', n: '보드 화면', d: '끌기 · 확대, 멀리서는 요약 · 가까이서는 상자.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ac_panel', t: 'aiface', n: '옆 칸과 따라가기', d: '오른쪽 패널, 아래 따라가기 단추, 읽는 법.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'ui_showcase', t: 'aiface', n: '쇼케이스 웰컴 헤더', d: '외부 방문자에게 스킬 가치 요약, 원클릭 설치 명령어 복사, 도메인별 예시 전환 탭을 제공.', s: 'done', c: 'index.html',
     rep: {k: '화면', table: 'screen',
      p: ['공개 주소로 들어온 사람이 보드 위에서 처음 만나는 얇은 띠입니다.', '처음 온 사람은 이것이 무엇이고 어떻게 설치하는지 모릅니다. 그래서 보드 · 스튜디오 · 가이드로 가는 단추와, 설치 명령을 복사하는 단추를 여기에 모았습니다.', '가이드에는 설치하고, 말하고, 열어 보는 세 걸음이 있고, 스튜디오에서는 설치하지 않고도 보드 내용을 고쳐 볼 수 있습니다.'],
      rows: [
       ['보이는 것', ['아키보드 이름', '보드 · 스튜디오 · 가이드', '더 보기']],
       ['누르면 되는 것', ['보드 바꾸기 (아키보드 · 메모 앱 · 내 보드)', '설치 명령 복사', 'GitHub에서 보기']],
       ['어느 파일', ['showcase/index.src.html (원본)', 'index.html (도구가 만든 한 파일)']]
      ],
      src: {t: '설치하기 전에 스튜디오에서 먼저 해 봐도 됩니다.', at: '공개 화면의 원본 · 가이드', href: 'https://github.com/gamercross/archi-board/blob/main/showcase/index.src.html'}}},
    {f: 'arch_4tier', id: 'ui_tour_cta', t: 'aiface', n: '투어 배너 · 안내', d: '첫 화면 아래 배너와 조작 안내.', s: 'done', c: 'engine/v1/board.js',
     rep: {k: '화면', dia: 'st_follow', table: 'screen',
      p: ['창을 차례로 짚어 주는 안내입니다. 누르면 걸음마다 볼 창으로 옮겨 가고 한두 문장 설명이 아래에 나옵니다.', '보드는 넓어서 처음 온 사람은 어디부터 볼지 모릅니다. 그래서 화면 아래에 "30초 흐름 따라가기" 안내를 띄워 둡니다.', '처음 보는 사람 쪽에서는 앞면 창만 지나는 걸음이 돌고, 닫으면 보던 자리에 남습니다.'],
      rows: [
       ['보이는 것', ['안내 한 줄과 "30초 흐름 따라가기"', '따라가는 동안 몇 번째 걸음인지와 설명']],
       ['누르면 되는 것', ['다음 · 이전', '자동으로 넘기기', '닫기 (Esc도 같다)']],
       ['어느 파일', ['engine/v1/board.js — showStep · stopTour', 'docs/board/board-data.js — tour (걸음의 글)']]
      ],
      src: {t: '처음 보시나요? 핵심 흐름부터 차례대로 짚어 드립니다', at: '그림을 그려 주는 엔진 · 첫 화면 아래 안내', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'arch_4tier', id: 'ui_pres', t: 'aiface', n: '발표 모드', d: '상단 칩과 미니맵을 숨기고 키보드 화살표로 프레임 간을 프레젠테이션처럼 이동하는 뷰 모드(#presBar).', s: 'done', c: 'engine/v1/board.js',
     rep: {k: '화면', table: 'screen',
      p: ['보드를 그대로 띄워 놓고 발표하는 화면입니다. 빈 설계도에서 시작해, 누를 때마다 다음 칸이 채워지고 크게 볼 칸은 저절로 열립니다.', '발표 자료를 따로 만들면 보드와 내용이 달라지기 쉽습니다. 그래서 보드의 내용 파일에 발표 차례를 적어 두고 보드가 그 차례로 움직이게 했습니다.', '차례대로만 갈 필요는 없습니다. 이미 나온 칸은 직접 눌러 열 수 있고, N을 누르면 그 걸음에서 할 말이 아래에 나옵니다.'],
      rows: [
       ['보이는 것', ['지금까지 채운 설계도', '지금 걸음의 이름과 몇 번째인지', 'N을 눌렀을 때: 할 말']],
       ['누르면 되는 것', ['다음 걸음: → · 스페이스 · 빈 곳 누르기', '앞 걸음: ←', '나온 칸을 누르기: 설명 칸이 열린다', 'Esc: 열린 칸을 닫는다. 닫힌 채로 또 누르면 발표를 끝낸다']],
       ['어느 파일', ['engine/v1/board.js — startPres · seqGo', 'docs/board/board-data.js — pres (걸음의 차례와 할 말)']]
      ],
      src: {t: '보드에 있으면 발표 모드가 이 차례로 돈다. show: 이 걸음에 새로 나오는 상자, open: 크게 열 상자, say: 할 말(N을 누르면 보임)', at: '그림을 그려 주는 엔진 · 발표 차례', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'arch_4tier', id: 'ac_skill', t: 'acomp', n: '보드 그리는 절차서', d: '새로 만드는 일곱 걸음과 고치는 차례를 적은 글.', s: 'done', c: 'skills/archi-board/SKILL.md'},
    {f: 'arch_4tier', id: 'ac_check', t: 'acomp', n: '틀린 곳 찾는 도구', d: '내용 파일을 읽어 빠진 칸 · 끊긴 선 · 어려운 말을 찾는다.', s: 'done', c: 'skills/archi-board/scripts/check.mjs'},
    {f: 'arch_4tier', id: 'ac_bundle', t: 'acomp', n: '한 파일로 묶는 도구', d: '한 파일로 묶고(inline) 데이터를 꺼낸다(unpack).', s: 'done', c: 'skills/archi-board/scripts/inline.mjs'},
    {f: 'arch_4tier', id: 'do_bdata', t: 'dobject', n: 'board-data.js', d: '보드의 모든 것을 담는 유일한 데이터 파일.', s: 'done', c: 'examples/memo/board-data.js', see: 'd_bdata',
     rep: {k: '데이터 · 보드 내용 파일', of: 'd_bdata', dia: 'cls_all',
      p: ['보드의 모든 내용이 들어 있는 파일 하나입니다. 창, 상자, 선, 순서도, 설명글이 여기 적혀 있습니다.', '내용이 여러 파일에 흩어지면 고칠 때 빠뜨립니다. 그래서 AI가 쓰고 고치는 파일을 이것 하나로 정했습니다.', '그림 모양은 여기 없습니다. 어떻게 그릴지는 그림을 그려 주는 엔진이 정하고, 이 파일은 무엇을 그릴지만 적습니다.'],
      rows: [
       ['적지 않는 것', '키 · 토큰 · 비밀번호 · 서버 주소 · 사람 이름']
      ],
      src: {t: '데이터 파일은 window.BOARD = { … } 하나만 둔다.', at: '내용 파일 형식 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md'}}},

    // [기술 층 - tec : 4계층 인프라(Infrastructure)]
    {f: 'arch_4tier', id: 'ac_engine', t: 'syssw', n: '그림을 그려 주는 엔진', d: '내용 파일을 읽어 보드를 그린다. 바깥 부품을 쓰지 않는다.', s: 'done', c: 'engine/v1/board.js'},
    {f: 'arch_4tier', id: 'node_cdn', t: 'node', n: '공개하고 점검하는 곳', d: '엔진 호스팅, 점검 CI, 플러그인 마켓.', s: 'done', c: '.github/workflows/check.yml'},
    {f: 'arch_4tier', id: 'art_single', t: 'artifact', n: 'board.single.html', d: '인터넷 없이 열리는 한 파일 사본.', s: 'done', c: 'skills/archi-board/scripts/inline.mjs', see: 'd_single',
     rep: {k: '데이터 · 묶은 한 파일', of: 'd_single', table: 'data',
      p: ['엔진과 보드 내용을 파일 하나에 넣은 사본입니다. 인터넷이 없어도 열리고, 파일 하나만 보내면 됩니다.', '보통 보드는 엔진을 인터넷에서 받아야 열립니다. 발표장처럼 인터넷을 믿을 수 없는 곳에서는 이 파일을 씁니다.', '대신 묶은 때의 엔진에 멈춰 있습니다. 엔진이 새로 나오면 다시 묶습니다.'],
      src: {t: 'board.single.html은 엔진을 안에 넣은 한 파일 사본이다. 인터넷 없이 열거나 claude.ai 아티팩트로 올릴 때 쓴다.', at: 'README · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#인터넷-없이--claudeai-아티팩트로'}}},

    // =========================================================================
    // 6. 뒷면 창: roadmap (이행 로드맵, layout: 'time')
    // =========================================================================
    {f: 'roadmap', id: 'pl_v1', t: 'plateau', n: '1단계 · 엔진 (v1.0~1.2)', d: '보드 엔진 · 지도 · 판단 차트 · 앞뒷면 · 틀린 곳 찾는 도구', s: 'done', col: 0,
     rep: {k: '만든 단계', table: 'step',
      p: ['보드를 그리는 바탕을 만든 단계입니다. 엔진이 내용 파일을 읽어 창, 지도, 순서도를 그리기 시작했습니다.', '이 단계에서 "엔진은 한 곳에, 내용은 프로젝트에"라는 나눔이 정해졌고, 뒤의 기능은 모두 그 위에 더해졌습니다.'],
      rows: [
       ['그때 들어간 것', ['객체 지도 · 데이터 지도 · 순서도', '판단 차트', '앞면과 뒷면']],
       ['왜', '그리는 바탕이 있어야 나머지를 얹을 수 있다'],
       ['어디서 보나', '만드는 사람 쪽의 객체 지도와 데이터 지도']
      ],
      src: {t: '1.2: 처음 보는 사람용 한 장 그림(layout \'view\')과 \'처음 보는 사람 / 만드는 사람\' 전환.', at: '그림을 그려 주는 엔진 · 첫머리의 바뀐 것', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'roadmap', id: 'pl_ux1', t: 'plateau', n: '2단계 · 처음 온 사람 안내', d: '처음 온 사람이 바로 이해하고 써 보는 입구', s: 'done', col: 1,
     rep: {k: '만든 단계', table: 'step',
      p: ['링크로 들어온 사람이 무엇인지 알고 써 볼 수 있게 입구를 만든 단계입니다.', '그 전에는 링크를 열면 예시 보드만 나와서, 처음 온 사람은 이것이 무슨 도구인지 알기 어려웠습니다.'],
      rows: [
       ['그때 들어간 것', ['무엇인지 알리는 위 띠', '설치 명령 복사', '보드 바꿔 보기']],
       ['왜', '처음 온 사람이 정체와 설치법을 알기 어려웠다'],
       ['어디서 보나', '공개 주소의 맨 위 띠']
      ],
      src: {t: '데모 진입 시 곧바로 메모 앱 캔버스가 열려, 비개발자나 첫 방문자가 이 도구의 정체와 설치법을 한눈에 알기 어렵던 문제를 해결했다.', at: '이 보드의 내용 파일 · 모범사례 카드 7', href: 'https://github.com/gamercross/archi-board/blob/main/docs/board/board-data.js'}}},
    {f: 'roadmap', id: 'pl_ux2', t: 'plateau', n: '3단계 · 발표 (v1.3)', d: '투어 배너 · 조작 안내 · 발표 모드', s: 'done', col: 2,
     rep: {k: '만든 단계', table: 'step',
      p: ['보드를 차례로 안내하고 발표에 쓸 수 있게 한 단계입니다.', '넓은 보드는 혼자 둘러보기에는 좋지만, 여러 사람에게 설명할 때는 어디를 보라고 짚어 줘야 합니다.'],
      rows: [
       ['그때 들어간 것', ['흐름 따라가기 안내', '조작 안내 한 줄', '발표 모드', '유저 스토리']],
       ['왜', '처음 온 사람과 발표를 듣는 사람이 길을 잃지 않게'],
       ['어디서 보나', '화면 아래 안내와 위 띠의 "발표 모드"']
      ],
      src: {t: '1.3: 유저 스토리(story)와 첫 화면 플로팅 투어 배너 · 발표(슬라이드) 모드 · 조작 코치마크.', at: '그림을 그려 주는 엔진 · 첫머리의 바뀐 것', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'roadmap', id: 'wp_core', t: 'wp', n: '엔진 v1.0 & 객체·데이터·순서도', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js',
     rep: {k: '만든 일', table: 'step',
      p: ['내용 파일을 읽어 무한 보드를 그리는 첫 엔진입니다.', '부품 카드를 모은 객체 지도, 데이터가 놓이는 곳을 그린 데이터 지도, 일이 오가는 순서도가 함께 들어갔습니다.'],
      rows: [
       ['그때 들어간 것', ['무한 보드', '객체 지도 · 데이터 지도', '순서도']],
       ['왜', '구조와 순서를 한 장에서 보려고'],
       ['어디서 보나', '만드는 사람 쪽의 객체 지도 · 데이터 지도']
      ],
      src: {t: '무한 보드 위에 ArchiMate 창 · 객체 지도 · 데이터 지도 · 순서도를 그린다.', at: '그림을 그려 주는 엔진 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'roadmap', id: 'wp_ins', t: 'wp', n: '판단 · 차트 (v1.1)', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js',
     rep: {k: '만든 일', table: 'step',
      p: ['코드가 숫자로 알려 주지 않는 값을 차트로 그리는 기능입니다. 열지도, 막대, 흐름도 셋이 있습니다.', '값만 보이면 믿을 수 없어서, 기준과 근거를 같은 자리에 두게 했습니다.'],
      rows: [
       ['그때 들어간 것', ['열지도 · 막대 · 흐름도', '기준과 근거 칸']],
       ['왜', '매긴 값을 다시 확인할 수 있게'],
       ['어디서 보나', '숫자로 본 보드']
      ],
      src: {t: 'insights — 판단 · 차트 (엔진 1.1 이상)', at: '내용 파일 형식 · insights', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md'}}},
    {f: 'roadmap', id: 'wp_aud', t: 'wp', n: '앞면 · 뒷면 전환 (v1.2)', s: 'done', col: 0, when: '완료', who: '코어팀', c: 'engine/v1/board.js',
     rep: {k: '만든 일', table: 'step',
      p: ['보드를 앞면과 뒷면으로 나누고 위 띠에서 바꾸게 한 일입니다.', '만드는 사람용 지도만 있을 때는 처음 보는 사람이 첫 화면에서 막혔습니다. 이때부터 보드를 열면 쉬운 말로 된 앞면이 먼저 나옵니다.'],
      rows: [
       ['그때 들어간 것', ['한 장 그림 · 차례 그림', '위 띠의 전환 단추']],
       ['왜', '부품부터 보이면 처음 보는 사람이 길을 잃는다'],
       ['어디서 보나', '위 띠의 "처음 보는 사람 / 만드는 사람"']
      ],
      src: {t: '엔진 1.2부터 위 띠에 처음 보는 사람 / 만드는 사람 전환이 있고', at: '앞면 만드는 법 · 첫머리', href: 'https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/audience.md'}}},
    {f: 'roadmap', id: 'wp_show', t: 'wp', n: '쇼케이스 웰컴 헤더 & 원클릭 설치 복사', s: 'done', col: 1, when: '11/03', who: 'UI/UX', c: 'index.html',
     rep: {k: '만든 일', table: 'step',
      p: ['공개 주소 맨 위에 이 도구가 무엇인지 알리는 띠와 설치 명령 복사 단추를 단 일입니다.', '설치 명령은 두 줄이라 손으로 치면 틀리기 쉽습니다. 누르면 복사되게 했습니다. 지금은 "더 보기" 안에 있습니다.'],
      rows: [
       ['그때 들어간 것', ['공개 화면의 위 띠', '설치 명령 복사']],
       ['왜', '처음 온 사람이 바로 써 볼 수 있게'],
       ['어디서 보나', '공개 주소의 "더 보기" → "설치 명령 복사"']
      ],
      src: {t: 'Claude Code에 붙여 넣는 두 줄', at: '공개 화면의 원본 · 더 보기', href: 'https://github.com/gamercross/archi-board/blob/main/showcase/index.src.html'}}},
    {f: 'roadmap', id: 'wp_tabs', t: 'wp', n: '예시 전환 탭 · 3단계 요약', s: 'done', col: 1, when: '11/03', who: 'UI/UX', c: 'index.html',
     rep: {k: '만든 일', table: 'step',
      p: ['공개 주소에서 다른 보드로 바꿔 보게 하고, 쓰는 법을 세 걸음으로 줄여 적은 일입니다.', '이 도구를 그린 보드만 보면 내 프로젝트에서는 어떻게 나올지 떠올리기 어렵습니다. 그래서 작은 메모 앱 보드를 함께 두었습니다.'],
      rows: [
       ['그때 들어간 것', ['아키보드 · 메모 앱 바꿔 보기', '쓰는 법 세 걸음']],
       ['왜', '다른 프로젝트를 그린 모습도 보여 주려고'],
       ['어디서 보나', '공개 주소의 "더 보기"와 "가이드"']
      ],
      src: {t: '위 띠의 더 보기에서 보드를 바꾼다.', at: 'README · 인터넷 없이', href: 'https://github.com/gamercross/archi-board/blob/main/README.md#인터넷-없이--claudeai-아티팩트로'}}},
    {f: 'roadmap', id: 'wp_cta', t: 'wp', n: '투어 배너 · 코치마크', s: 'done', col: 2, when: '11/03', who: '엔진 UX', c: 'engine/v1/board.js',
     rep: {k: '만든 일', table: 'step',
      p: ['첫 화면 아래에 따라가기 안내를 띄우고, 보드를 움직이는 법을 한 줄로 알려 주는 일입니다.', '위 띠의 단추는 여럿 가운데 하나라 놓치기 쉽습니다. 그래서 눈이 가는 자리에 한 번 더 두었고, 닫거나 따라가기를 시작하면 사라집니다.'],
      rows: [
       ['그때 들어간 것', ['따라가기 안내', '움직이는 법 한 줄']],
       ['왜', '처음 온 사람이 어디부터 볼지 모른다'],
       ['어디서 보나', '보드를 처음 연 화면의 아래쪽']
      ],
      src: {t: '처음 보시나요? 핵심 흐름부터 차례대로 짚어 드립니다', at: '그림을 그려 주는 엔진 · 첫 화면 아래 안내', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}},
    {f: 'roadmap', id: 'wp_pres', t: 'wp', n: '발표 모드', s: 'done', col: 2, when: '11/03', who: '엔진 UX', c: 'engine/v1/board.js',
     rep: {k: '만든 일', table: 'step',
      p: ['보드를 슬라이드처럼 한 창씩 넘기는 발표 모드를 만든 일입니다.', '발표 자료를 따로 만들면 보드와 자료가 달라집니다. 보드 자체로 발표하면 고칠 곳이 하나입니다.', '처음에는 창을 차례로 넘기기만 했고, 지금은 발표 차례를 적어 둔 보드라면 빈 설계도가 한 칸씩 채워집니다.'],
      rows: [
       ['그때 들어간 것', ['창을 크게 맞추기', '이전 · 다음 · 끝내기', '자판 화살표']],
       ['왜', '발표 자료를 따로 만들지 않으려고'],
       ['어디서 보나', '위 띠의 "발표 모드"']
      ],
      src: {t: 'else stopPres(); });', at: '그림을 그려 주는 엔진 · 발표 모드 단추', href: 'https://github.com/gamercross/archi-board/blob/main/engine/v1/board.js'}}}
  ],

  // ───────── [상자 사이 관계 (relations)] ─────────
  relations: [
    // 설계 지도 — 기능이 요구를 채우고, 분석 · 설계 · 확인이 그 기능을 이룬다. 기능은 쓰는 사람을 돕는다
    ['fn1', 'fr1', 'realization'], ['fn1', 'nf1', 'realization'], ['fn2', 'fr2', 'realization'], ['fn2', 'nf2', 'realization'], ['fn3', 'fr3', 'realization'], ['fn4', 'fr4', 'realization'],
    ['st1', 'fn1', 'realization'], ['dy1', 'fn1', 'realization'], ['ar1', 'fn1', 'realization'], ['da1', 'fn1', 'realization'], ['ui1', 'fn1', 'realization'], ['ok1', 'fn1', 'realization'],
    ['st2', 'fn2', 'realization'], ['dy2', 'fn2', 'realization'], ['ar2', 'fn2', 'realization'], ['da2', 'fn2', 'realization'], ['ui2', 'fn2', 'realization'], ['ok2', 'fn2', 'realization'],
    ['st3', 'fn3', 'realization'], ['dy3', 'fn3', 'realization'], ['ar3', 'fn3', 'realization'], ['da3', 'fn3', 'realization'], ['ui3', 'fn3', 'realization'], ['ok3', 'fn3', 'realization'],
    ['st4', 'fn4', 'realization'], ['dy4', 'fn4', 'realization'], ['ar4', 'fn4', 'realization'], ['da4', 'fn4', 'realization'], ['ui4', 'fn4', 'realization'], ['ok4', 'fn4', 'realization'],
    ['ca1', 'st1', 'aggregation'], ['ca1', 'st2', 'aggregation'], ['ca1', 'st3', 'aggregation'], ['ca1', 'st4', 'aggregation'],
    ['fn1', 'vu_maker', 'serving'], ['fn2', 'vu_first', 'serving'], ['fn3', 'vu_eval', 'serving'], ['fn4', 'vu_maker', 'serving'],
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
    u_eval: ['평가자', 'vu_eval'],
    shooter: ['창 사진 찍기', 'ar4'],
    planner: ['계획서 뽑기', 'ar4']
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
        ['showcase', 'engine', '엔진을 불러온다', 'engine/v1/board.js'],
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
          {steps: [1], title: '엔진을 불러온다'},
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
          {steps: [1, 2], title: '엔진을 불러온다'},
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
      id: 'uc_plan',
      f: 'arch_4tier',
      s: '분석서 뽑기',
      t: '보드에서 분석서와 계획서를 뽑는다',
      d: '말 한마디에서 초안과 남은 칸 목록이 나오기까지.',
      lanes: ['builder', 'agent', 'checker', 'shooter', 'planner'],
      steps: [
        ['builder', 'agent', '보드로 계획서 만들어 줘', '"보드로 계획서 만들어줘"'],
        ['agent', 'checker', '먼저 점검한다', 'node scripts/check.mjs'],
        ['checker', 'agent', '잘못이 0개라고 알린다', 'exit 0', {r: true}],
        ['agent', 'shooter', '창마다 사진을 찍는다', 'node scripts/shots.mjs', {alt: '사진 찍는 도구가 있을 때'}],
        ['agent', 'planner', '두 문서를 뽑는다', 'node scripts/plan.mjs'],
        ['planner', 'planner', '보드를 읽어 항목 차례로 쓴다', '없는 칸은 [아직]'],
        ['planner', 'agent', '계획서 · 분석서와 [아직] 줄', '마크다운 · 인쇄용 HTML', {r: true}],
        ['agent', 'builder', '[아직] 줄을 그대로 알린다', '', {r: true}]
      ],
      story: {
        who: 'ba_builder', want: '그린 모델로 문서 초안을 얻는다', why: '같은 내용을 두 번 쓰지 않으려고',
        summary: '보드를 읽어 두 문서의 초안을 쓰고, 보드에 없는 칸은 사람이 채우게 남긴다.',
        scenes: [
          {steps: [0], title: '뽑아 달라고 한다', sees: '대화창에 요청 한 줄', basis: ['skills/archi-board/SKILL.md — 계획서 뽑기']},
          {steps: [1, 2], title: '먼저 점검한다', basis: ['skills/archi-board/scripts/check.mjs']},
          {steps: [3], title: '창마다 사진을 찍는다', basis: ['skills/archi-board/scripts/shots.mjs']},
          {steps: [4, 5], title: '보드를 읽어 두 문서를 쓴다', basis: ['skills/archi-board/scripts/plan.mjs']},
          {steps: [6, 7], title: '초안과 [아직] 줄을 받는다', sees: '문서 둘과 남은 칸 목록', basis: ['docs/board/plan/']}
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
      uc_plan: {
        when: '보드를 다 그린 뒤 "보드로 계획서 만들어줘"라고 말한다.',
        must: ['점검한다'],
        end: '분석서와 계획서 초안, 그리고 사람이 채울 칸의 목록이 남는다.',
        fail: '점검에 잘못이 있으면 뽑지 않고 보드부터 고친다.'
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

  // ───────── [발표 차례 (pres) — 발표 모드가 이 차례로 설계 지도를 채운다. say는 N을 누르면 보이는 할 말] ─────────
  pres: [
    {t: '빈 설계도', f: 'v_design',
     say: 'archi-board는 프로젝트 코드를 읽어 구조를 보드 한 장으로 그려 주는 스킬입니다. 오늘은 이것을 어떻게 설계했는지 보여 드리겠습니다. 무엇을 그릴지는 제가 정했고, 그림은 archi-board가 그렸고, 코드는 Claude Code와 함께 만들었습니다. 지금은 빈 설계도입니다. 요구부터 하나씩 채워 보겠습니다.'},
    {t: '요구 여섯', show: ['fr1', 'nf1', 'fr2', 'nf2', 'fr3', 'fr4'],
     say: '쓰면서 불편했던 것에서 요구 여섯을 정의했습니다. FR은 무엇을 하느냐를 적은 기능적 요구 넷이고, NFR은 어떤 특성이어야 하느냐를 적은 비기능적 요구 둘입니다.'},
    {open: 'fr1',
     say: '첫 요구입니다. 구조를 설명하는 문서를 따로 써야 하는 것이 불편했습니다. 그래서 코드를 읽어 구조를 한 장으로 그리기로 했습니다. 요구마다 번호와 인수 기준, 확인 방법을 같이 적었습니다. 그래야 다 됐는지 나중에 판정할 수 있습니다.'},
    {t: '제일 어려웠던 요구', open: 'nf2',
     say: '제일 어려웠던 요구입니다. 처음 보는 사람이 5초 안에 이것이 무엇이고 누구를 돕는지 알아야 합니다. 그냥 쉬워야 한다고 쓰면 확인할 수가 없어서, 5초 보여 주고 화면을 가린 다음 묻는 방법까지 정했습니다. 사람에게 해 본 기록은 아직 없습니다.'},
    {t: '기능 넷', show: ['fn1', 'fn2', 'fn3', 'fn4'],
     say: '요구 여섯에서 기능 넷이 나왔습니다. 보드를 만든다, 따라가며 이해한다, 다시 볼 곳을 찾는다, 분석서를 뽑는다입니다. 선을 따라 올라가면 어느 요구에서 나온 기능인지 보입니다. 첫 기능을 끝까지 따라가 보겠습니다.'},
    {open: 'fn1',
     say: '보드를 만든다는 유스케이스입니다. 주 액터는 만드는 사람이고, 말 한마디로 시작합니다. 만들 때는 점검이 반드시 들어가야 해서 포함 관계로 이었습니다. 잘못이 나오면 고치고 다시 점검하는 갈래도 정했습니다.'},
    {t: '보드를 만든다 · 일하는 차례', open: 'fn1', pic: 'act_create',
     say: '같은 기능을 일하는 차례로 그리면 액티비티 다이어그램이 됩니다. 점검에서 길이 갈라집니다. 잘못이 있으면 고치고 돌아오고, 없으면 보드를 띄웁니다.'},
    {show: 'st1', open: 'st1',
     say: '이제 분석입니다. 먼저 보드가 무엇으로 되어 있는지 클래스 넷으로 정했습니다. 보드가 창을 담고, 창이 상자를 담고, 선이 상자를 잇습니다. 끝의 숫자가 다중도입니다. 창 하나에 상자는 0개 이상이고, 선 하나는 상자 둘을 잇습니다.'},
    {show: 'dy1', open: 'dy1',
     say: '다음은 움직임입니다. 보드 만들어 줘 한마디 뒤에 무엇이 어떤 차례로 오가는지 시퀀스 다이어그램으로 그렸습니다. 가운데 loop가 중요합니다. 점검에서 잘못이 0개가 될 때까지 고치고 다시 맡깁니다.'},
    {show: 'ar1', open: 'ar1',
     say: '여기서부터 설계입니다. 맡은 일에 따라 세 층으로 나눴습니다. 화면 틀은 그대로 두고, 내용은 보드마다 다르고, 엔진은 한 곳만 고치면 됩니다. 엔진이 좋아지면 만든 보드도 좋아진다는 NFR-1이 여기서 이루어집니다.'},
    {show: 'da1', open: 'da1',
     say: '데이터 설계입니다. 상자 하나는 여러 상자와 이어지고 반대도 그래서, 다대다 관계입니다. 가운데에 선 테이블을 두고, 보내는 상자와 받는 상자를 외부 키로 넣어 일대다 둘로 풀었습니다.'},
    {show: 'ui1', open: 'ui1',
     say: '사람이 만나는 화면입니다. 두 가지를 지켰습니다. 가시성은 지금 상태가 보이는 것입니다. 눌린 단추로 어느 쪽을 보고 있는지 압니다. 피드백은 누르면 바로 알려 주는 것입니다. 상자를 누르면 이어진 것만 밝게 남습니다.'},
    {show: 'ok1', open: 'ok1',
     say: '마지막은 확인입니다. 점검에서 잘못이 0개가 되면 병합하고, 병합하면 공개 주소에 배포됩니다. 점검이 초록이어야 병합되도록 규칙도 켜 두었습니다. 병합한 PR은 서른 개가 넘고, 배포가 실패한 적은 없습니다. 첫 기능의 줄기가 끝까지 채워졌습니다.'},
    {t: '따라가며 이해한다 · 화면의 상태', show: ['st2', 'dy2', 'ar2', 'da2', 'ui2', 'ok2'], open: 'dy2', pic: 'st_follow',
     say: '두 번째 기능도 같은 길로 채웁니다. 처음 보는 사람이 길을 잃지 않게 하는 기능입니다. 링크를 열면 앞면 한 장이 먼저 나오고, 따라가기가 창을 차례로 비춥니다. 이 기능은 누를 때마다 화면이 바뀌어서 상태 다이어그램도 그렸습니다. 확인 칸의 5초 시험은 아직입니다.'},
    {show: ['st3', 'dy3', 'ar3', 'da3', 'ui3', 'ok3'], open: 'fn3',
     say: '세 번째는 요구가 바뀌었을 때 다시 볼 곳을 찾는 기능입니다. 새 데이터를 만들지 않고, 아까 본 선 테이블을 거꾸로 따라갑니다. 요구를 누르면 다시 봐야 할 칸만 색이 남습니다. 규칙대로 모으는지는 자동 시험으로 확인합니다.'},
    {show: ['st4', 'dy4', 'ar4', 'da4', 'ui4', 'ok4'], open: 'fn4',
     say: '네 번째는 지금까지 본 모델로 요구사항 분석서를 뽑는 기능입니다. 문서 항목마다 어느 칸을 읽을지 정해 두었습니다. 보드에 없는 칸은 지어내지 않고 아직이라고 남겨서, 사람이 채우게 했습니다.'},
    {show: 'ca1', open: 'ca1',
     say: '기능 넷에서 나온 클래스를 모으면 이 한 장이 됩니다. 보드, 창, 상자, 선이 바탕이고, 따라가기와 다시 볼 곳과 문서가 모두 그 바탕을 씁니다.'},
    {t: '다 채워진 설계도', f: 'v_design', line: '설계도가 다 채워졌습니다 · 요구가 바뀌면 1번부터 다시',
     say: '요구에서 시작해 설계도가 다 채워졌습니다. 요구가 바뀌면 맨 위로 돌아가 이 길을 다시 따라갑니다. 만들어 오며 시스템 분석과 설계를 공부했고, 제작할 요구사항들을 직접 정의해 봤습니다. 감사합니다.'}
  ],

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
