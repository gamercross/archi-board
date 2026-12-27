// archi-board 자기 자신의 다이어그램 — 내용만 적고, 그림은 엔진(engine/v1/diagram.js)이 그린다.
// 지금은 board-data.js 옆에 따로 둔다(board-data.js 다음에 불러온다). 나중에 board-data.js의 diagrams 칸으로 합친다.
// 적는 법 · 표기 표: skills/archi-board/references/diagrams.md
//
// 어긋나지 않게 한곳에만 적는다:
//   클래스  — cls_model 한 곳에 모두 적고, 그림마다 from · pick으로 골라 쓴다(전체 한 장은 개념 수준, 기능별은 타입까지).
//             전체 한 장(cls_all)의 클래스 = 기능별 네 장에 나온 클래스를 모은 것. 수가 어긋나면 시험이 잡는다.
//   시퀀스  — 순서도(usecases)에서 저절로(of).
//   액티비티 — 같은 순서도 · 시퀀스에서 저절로(of). loop · alt 칸이 선택 마디와 되돌아가는 흐름이 된다.
(function (B) {
  B.diagrams = Object.assign(B.diagrams || {}, {

    // ───────── 클래스의 원본 — 그리지 않고 골라 쓰기만 한다 ─────────
    // 속성: 이름: 타입 = 초기값 (파생 속성은 앞에 /) · 오퍼레이션: 이름(매개변수: 타입): 반환. 타입은 내용 파일 형식(references/data-format.md)과 엔진에 있는 것만.
    cls_model: {
      type: 'class', model: true, t: 'archi-board의 클래스 — 원본',
      nodes: [
        {id: 'board', n: '보드', attrs: ['제목: String', '한 줄 설명: String', '처음 열 창: String', '형식: Integer = 1'], ops: ['보는 쪽 바꾸기(쪽: String)', '전체 보기()', '흐름 따라가기()']},
        {id: 'frame', n: '창', attrs: ['제목: String', '보는 사람: String', '답하는 질문: String', '놓는 꼴: String = rows', '중요도: Integer', '/ 진행 비율'], ops: ['열기(창 id: String)']},
        {id: 'el', n: '상자', attrs: ['이름: String', '종류: String', '상태: String', '설명: String', '바뀐 날: String'], ops: ['이어진 것 비추기()', '바뀌면 볼 곳(): 다시 볼 곳']},
        {id: 'rel', n: '선', attrs: ['보내는 상자: String', '받는 상자: String', '관계: String'], ops: ['상자 잇기()']},
        {id: 'req', n: '요구', l: 'mot', attrs: ['번호: String', '종류: String', '인수 기준: String', '확인 방법: String', '시험: String [0..*]']},
        {id: 'step', n: '따라가기 걸음', l: 'app', attrs: ['제목: String', '설명: String', '비출 창: String [1..*]', '켤 상자: String [0..*]'], ops: ['보이기(차례: Integer)']},
        {id: 'imp', n: '다시 볼 곳', l: 'imp', attrs: ['이어진 상자: String [0..*]', '객체 · 데이터: String [0..*]', '순서도: String [0..*]', '시험 · 코드: String [0..*]'], ops: ['비추기()']},
        {id: 'doc', n: '문서', l: 'app', abstract: true, attrs: ['항목 차례: String [1..*]', '남은 칸: String [0..*]', '붙일 그림: String [0..*]'], ops: ['머리 쓰기(번호: String, 제목: String)', '아직 남기기(무엇: String): String', '글로 내기(): String']},
        {id: 'plan', n: '프로젝트 관리 계획서', l: 'app', attrs: ['서론 · 개발 계획', '팀 · 품질 · 환경', '산출물 · 리스크']},
        {id: 'reqdoc', n: '요구사항 분석서', l: 'app', attrs: ['행위자 · 유즈케이스', '정적 · 동적 모델', '제약 · 추적표']},
        {id: 'shot', n: '창 사진', l: 'tec', attrs: ['창 id: String', '파일: String']}
      ],
      edges: [
        ['board', 'frame', 'comp', '담는다', {a: '1', b: '1..*'}],
        ['frame', 'el', 'comp', '담는다', {a: '1', b: '0..*'}],
        ['rel', 'el', 'assoc', '잇는다', {a: '0..*', b: '2'}],
        ['el', 'el', 'assoc', '틀 안에 둔다', {a: '0..1', ra: '틀', b: '0..*', rb: '단계'}],                    // 회귀 연관 — 상자가 상자를 품는다(kids)
        ['req', 'el', 'gen'],
        ['board', 'step', 'comp', '차례로 가진다', {a: '1', b: '0..*'}],
        ['step', 'frame', 'dir', '비춘다', {b: '1..*'}],
        ['step', 'el', 'dir', '켠다', {b: '0..*'}],
        ['imp', 'rel', 'dep', '따라간다'],
        ['imp', 'el', 'dir', '모은다', {b: '1..*'}],
        ['doc', 'board', 'dep', '읽는다'],
        ['doc', 'shot', 'agg', '넣는다', {b: '0..*'}],
        ['plan', 'doc', 'gen'],
        ['reqdoc', 'doc', 'gen'],
        ['shot', 'frame', 'dir', '찍는다', {b: '1'}]
      ]
    },

    // ───────── 전체 한 장 — 개념 수준: 중요한 클래스와 관계, 칸에는 이름과 대표 속성 · 오퍼레이션만 ─────────
    cls_all: {
      type: 'class', t: 'archi-board 전체 클래스', from: 'cls_model', detail: 'concept', drop: ['el>el'],
      at: {doc: [0, 0], board: [0, 1], step: [0, 2],
           plan: [1, 0], shot: [1, 1], frame: [1, 2], imp: [1, 3],
           reqdoc: [2, 0], req: [2, 1], el: [2, 2], rel: [2, 3]},
      note: '기능별 네 장은 이 그림에서 골라 타입까지 적은 것이다',
      // 발표 칸(가로로 긴 자리)에서는 이름만 남긴다 — 열한 클래스의 속성까지는 그 칸에 들어가지 않는다
      wide: {detail: 'name', note: ''}
    },

    // ───────── 기능 1 · 보드를 만든다 ─────────
    cls_create: {
      type: 'class', t: '보드를 만든다 — 보드 · 창 · 상자 · 선', from: 'cls_model', pick: ['board', 'frame', 'rel', 'el'],
      at: {board: [0, 0], frame: [0, 1], rel: [1, 0], el: [1, 1]},
      // 발표 칸에서는 개념만 — 클래스 넷과 담는다 · 잇는다. 회귀 연관은 세운 그림에만 둔다
      wide: {detail: 'concept', max: 3, note: '', drop: ['el>el'], at: {board: [0, 0], frame: [0, 1], el: [0, 2], rel: [0, 3]}},
      note: '창 하나에 상자는 0개 이상(0..*), 선 하나는 상자 둘(2)을 잇는다. 상자는 다른 상자를 단계로 품을 수 있다(회귀 연관)'
    },
    seq_create: {type: 'sequence', of: 'uc_create'},
    act_create: {type: 'activity', of: 'uc_create'},

    // ───────── 기능 2 · 따라가며 이해한다 ─────────
    cls_follow: {
      type: 'class', t: '따라가며 이해한다 — 걸음 · 창 · 상자', from: 'cls_model', pick: ['board', 'step', 'frame', 'el'], drop: ['el>el'],
      at: {board: [0, 0], step: [0, 1], frame: [1, 0], el: [1, 1]},
      wide: {detail: 'concept', max: 2, note: ''},
      note: '걸음마다 비출 창은 하나 이상(1..*), 켤 상자는 없어도 된다(0..*)'
    },
    // 순서도에 볼 창이 남아 있는 동안 되풀이한다는 것만 덧댄다
    seq_follow: {type: 'sequence', of: 'uc_first', frames: [{k: 'loop', from: 5, to: 6, guard: '볼 창이 더 있으면'}]},
    act_follow: {type: 'activity', of: 'seq_follow'},

    // ───────── 기능 3 · 다시 볼 곳을 찾는다 ─────────
    cls_impact: {
      type: 'class', t: '다시 볼 곳을 찾는다 — 요구 · 상자 · 선', from: 'cls_model', pick: ['el', 'rel', 'req', 'imp'], drop: ['el>el'],
      at: {el: [0, 0], rel: [0, 1], req: [1, 0], imp: [1, 1]},
      wide: {detail: 'concept', max: 3, note: '', at: {req: [0, 0], el: [0, 1], rel: [0, 2], imp: [0, 3]}},
      note: '빈 삼각형은 일반화: 요구는 상자의 한 종류다. 점선 화살표는 의존: 선을 따라가며 모은다'
    },
    seq_impact: {type: 'sequence', of: 'uc_eval'},
    act_impact: {type: 'activity', of: 'uc_eval'},

    // ───────── 기능 4 · 분석서를 뽑는다 ─────────
    cls_plan: {
      type: 'class', t: '분석서를 뽑는다 — 보드 · 문서 · 창 사진', from: 'cls_model', pick: ['board', 'doc', 'shot', 'plan', 'reqdoc'],
      at: {board: [0, 0], doc: [0, 1], shot: [0, 2], plan: [1, 1], reqdoc: [1, 2]},
      wide: {detail: 'concept', max: 2, note: ''},
      note: '기울인 이름은 추상 클래스: 두 문서는 같은 틀에서 나온다. 보드에 없는 칸은 지어내지 않고 [아직]으로 남긴다'
    },
    // 순서도(uc_plan)에서 저절로 — 스킬 절차서의 "계획서 뽑기" 차례
    seq_plan: {type: 'sequence', of: 'uc_plan'},
    act_plan: {type: 'activity', of: 'seq_plan'},

    // ───────── 종류마다 한 장 ─────────
    // 유스케이스: 누가 무엇을 하러 오나
    uc_all: {
      type: 'usecase', t: 'archi-board로 하는 일', system: 'archi-board',
      nodes: [
        {id: 'builder', k: 'actor', n: '만드는 사람', row: 0, col: 0},
        {id: 'viewer', k: 'actor', n: '처음 보는 사람', row: 2, col: 0},
        {id: 'eval', k: 'actor', n: '평가자', row: 3, col: 0},
        {id: 'make', n: '보드를 만든다', row: 0, col: 1},
        {id: 'plan', n: '분석서를 뽑는다', row: 1, col: 1},
        {id: 'follow', n: '따라가며 이해한다', row: 2, col: 1},
        {id: 'impact', n: '다시 볼 곳을 찾는다', row: 3, col: 1},
        {id: 'check', n: '점검한다', row: 0, col: 2},
        {id: 'shot', n: '창 사진을 찍는다', row: 1, col: 2}
      ],
      edges: [
        ['builder', 'make'], ['builder', 'plan'], ['viewer', 'follow'], ['eval', 'impact'],
        ['eval', 'viewer', 'gen'],
        ['make', 'check', 'include'], ['plan', 'check', 'include'],
        ['shot', 'plan', 'extend']
      ],
      note: '«include»는 반드시 들어가는 일, «extend»는 조건이 맞을 때만 더해지는 일',
      // 발표 칸에서는 액터를 왼쪽과 오른쪽에 두고 두 줄로 놓는다
      wide: {note: '', at: {builder: [0, 0], make: [0, 1], check: [0, 2], follow: [0, 3], viewer: [0, 4], plan: [1, 1], shot: [1, 2], impact: [1, 3], eval: [1, 4]}}
    },
    // 상태: 보드를 누르는 동안 화면이 어떤 상태로 바뀌나
    st_follow: {
      type: 'state', t: '따라가며 이해한다 — 화면의 상태',
      nodes: [
        {id: 's0', k: 'start', row: 0, col: 0},
        {id: 'front', n: '앞면 보기', row: 0, col: 1, l: 'app'},
        {id: 'back', n: '뒷면 보기', row: 1, col: 1, l: 'bus'},
        {id: 'h', k: 'history', row: 0, col: 2},
        {id: 'lit', n: '상자를 비춤', row: 0, col: 3, l: 'imp', acts: ['entry / 이어진 것만 밝게', 'entry / 옆 칸을 연다']},
        {id: 'tour', n: '따라가기 중', row: 1, col: 3, l: 'tec', acts: ['entry / 걸음의 창으로', 'entry / 설명을 띄운다']}
      ],
      groups: [{id: 'view', n: '보는 중', ids: ['front', 'back', 'h']}],
      edges: [
        ['s0', 'front', 'tr', '보드를 연다'],
        ['front', 'back', 'tr', '만드는 사람'],
        ['back', 'front', 'tr', '처음 보는 사람'],
        ['view', 'lit', 'tr', '상자를 누름'],
        ['lit', 'lit', 'tr', '다른 상자'],
        ['lit', 'h', 'tr', '빈 곳을 누름 · Esc'],
        ['view', 'tour', 'tr', '흐름 따라가기를 누름'],
        ['tour', 'tour', 'tr', '다음 · 이전'],
        ['tour', 'h', 'tr', '닫기 · Esc'],
        ['tour', 'lit', 'tr', '상자를 누름']
      ],
      note: 'H(히스토리)는 닫으면 보던 쪽으로 돌아간다는 표시',
      wide: {note: ''}
    },

    // 패키지: 저장소의 폴더가 무엇에 기대나 — 점선 화살표는 화살표 끝의 폴더가 없으면 못 도는 쪽에서 나간다
    pkg_repo: {
      type: 'package', t: '저장소의 폴더 — 무엇이 무엇에 기대나',
      nodes: [
        {id: 'ci', n: '.github/workflows', sub: '자동 점검', l: 'tec', row: 0, col: 1},
        {id: 'rust', n: 'rust', sub: '보조 도구 ab', l: 'tec', row: 0, col: 2},
        {id: 'hooks', n: 'hooks', sub: '고치면 알려 주는 훅', l: 'app', row: 1, col: 0},
        {id: 'tools', n: 'tools', sub: '시험 · 공개 화면 만들기', l: 'app', row: 1, col: 1},
        {id: 'show', n: 'showcase', sub: '공개 화면의 원본 틀', l: 'pla', row: 1, col: 2},
        {id: 'scripts', n: 'scripts', sub: '점검 · 묶기 · 뽑기', l: 'app', row: 2, col: 0},
        {id: 'assets', n: 'assets', sub: '빈 보드 틀', l: 'pla', row: 3, col: 0},
        {id: 'self', n: 'docs/board', sub: '아키보드 보드', l: 'bus', row: 2, col: 1},
        {id: 'memo', n: 'examples/memo', sub: '메모 앱 보드', l: 'bus', row: 2, col: 2},
        {id: 'engine', n: 'engine/v1', sub: '그림을 그려 주는 엔진', l: 'app', row: 3, col: 1}
      ],
      groups: [{id: 'skill', n: 'skills/archi-board', ids: ['scripts', 'assets']}],
      edges: [
        ['ci', 'tools'], ['ci', 'rust'], ['hooks', 'scripts'], ['tools', 'scripts'], ['tools', 'show'], ['tools', 'self'], ['tools', 'memo'],
        ['scripts', 'engine'], ['assets', 'engine'], ['self', 'engine'], ['memo', 'engine']
      ],
      note: '엔진은 저장소의 다른 폴더에 기대지 않는다. 다른 폴더를 거쳐 가는 선은 뺐다',
      wide: {note: ''}
    },
    // 배치: 무엇이 어디에 놓이나 — "무엇이 어디에 있나" 창(v_place)과 같은 자리 넷, 같은 이름. 점선 테두리는 아직 없는 것
    dep_place: {
      type: 'deployment', t: '무엇이 어디에 놓이나',
      nodes: [
        {id: 'ps_skillsrc', n: '스킬 원본', sub: 'skills/archi-board/', row: 0, col: 0},
        {id: 'ps_enginesrc', n: '엔진 원본', sub: 'engine/v1/', row: 1, col: 0},
        {id: 'ps_ci', n: '자동 점검', sub: '.github/workflows/', row: 2, col: 0},
        {id: 'ps_ab', n: '보조 도구 내려받기', todo: true, row: 3, col: 0},
        {id: 'ps_engineurl', n: '엔진 공용 주소', sub: 'engine/v1/', row: 1, col: 1},
        {id: 'ps_v2', n: '엔진 v2', todo: true, row: 2, col: 1},
        {id: 'ps_plugin', n: 'Claude Code 플러그인', l: 'app', row: 0, col: 2},
        {id: 'ps_browser', n: '브라우저의 보드 화면', l: 'app', row: 1, col: 2},
        {id: 'ps_proj', n: '프로젝트의 보드 폴더', sub: 'docs/board/', l: 'app', row: 2, col: 2},
        {id: 'ps_art', n: 'claude.ai에 올린 보드', sub: '묶은 한 파일', l: 'app', row: 3, col: 2}
      ],
      groups: [
        {id: 'ps_repo', n: '공개 저장소', ids: ['ps_skillsrc', 'ps_enginesrc', 'ps_ci', 'ps_ab']},
        {id: 'ps_pages', n: '공개 주소', ids: ['ps_engineurl', 'ps_v2']},
        {id: 'ps_mac', n: '내 컴퓨터', ids: ['ps_plugin', 'ps_proj', 'ps_browser']},
        {id: 'ps_claude', n: 'claude.ai', ids: ['ps_art']}
      ],
      edges: [
        ['ps_skillsrc', 'ps_plugin', 'flow', '설치한다'],
        ['ps_enginesrc', 'ps_engineurl', 'flow', '병합하면 나간다'],
        ['ps_engineurl', 'ps_browser', 'flow', '엔진을 받는다'],
        ['ps_proj', 'ps_browser', 'flow', '연다'],
        ['ps_proj', 'ps_art', 'flow', '묶어 올린다']
      ],
      note: '입체 상자는 놓이는 자리, 종이 표시가 있는 네모는 거기 놓이는 파일, 점선 테두리는 아직 없는 것',
      wide: {note: ''}
    },
    // 커뮤니케이션: 시퀀스(seq_create)와 같은 순서도에서 저절로 — 시간 대신 누가 누구와 이어졌나를 본다. 번호가 차례
    com_create: {type: 'communication', of: 'uc_create', wide: {note: ''}},
    // 안쪽 구조: 객체 지도의 객체 하나를 열면 나오는 그림과 같은 것
    in_skill: {type: 'composite', of: 'ac_skill'},

    // ───────── 발표 칸에 들어가는 그림 — 설계 지도의 그 칸에 적힌 글 · 표와 같은 말로 ─────────
    // 요구 여섯: 요구 상자의 칸(번호 · 글 · 종류 · 인수 기준 · 확인 방법)과 그 요구에서 나온 기능에서 저절로
    req_fr1: {type: 'requirement', of: 'fr1'},
    req_nfr1: {type: 'requirement', of: 'nf1'},
    req_fr2: {type: 'requirement', of: 'fr2'},
    req_nfr2: {type: 'requirement', of: 'nf2'},
    req_fr3: {type: 'requirement', of: 'fr3'},
    req_fr4: {type: 'requirement', of: 'fr4'},

    // 구조 넷 — 컴포넌트 다이어그램. 작은 글은 그 칸 표의 파일 · 이름
    // 층 셋: 틀이 엔진을 부르고, 엔진이 내용을 읽는다
    cmp_create: {
      type: 'component', t: '보드를 만든다 — 틀 · 엔진 · 내용',
      nodes: [
        {id: 'frame', n: '화면 틀', l: 'pla', sub: ['index.html', '그대로 둔다'], row: 0, col: 0},
        {id: 'engine', n: '그림을 그려 주는 엔진', l: 'app', sub: ['engine/v1/', '한 곳만 고치면 모든 보드가 좋아진다'], row: 1, col: 0},
        {id: 'data', n: '보드 내용', l: 'tec', sub: ['board-data.js', '보드마다 다르다'], row: 2, col: 0}
      ],
      edges: [['frame', 'engine', 'dep', '부른다'], ['engine', 'data', 'dep', '읽는다']],
      wide: {at: {frame: [0, 0], engine: [0, 1], data: [0, 2]}}
    },
    // 맡는 곳 셋: 전환 띠와 따라가기가 모두 카메라에 비출 창을 넘긴다
    cmp_follow: {
      type: 'component', t: '따라가며 이해한다 — 전환 띠 · 따라가기 · 카메라',
      nodes: [
        {id: 'mode', n: '전환 띠', sub: 'setMode', row: 0, col: 0},
        {id: 'tour', n: '따라가기', sub: 'showStep', row: 1, col: 0},
        {id: 'win', k: 'iface', n: '비출 창', row: 0, col: 1},
        {id: 'cam', n: '카메라', sub: 'fly · camFor', row: 0, col: 2}
      ],
      groups: [{id: 'engine', n: '그림을 그려 주는 엔진', ids: ['mode', 'tour', 'win', 'cam']}],
      edges: [['cam', 'win', 'provide'], ['mode', 'win', 'require'], ['tour', 'win', 'require']],
      note: '공은 내놓는 일, 반원은 쓰는 일: 전환 띠와 따라가기가 비출 창을 넘기면 카메라가 그 창으로 옮겨 간다',
      wide: {note: ''}
    },
    // 맡는 곳 셋: 모으는 규칙은 하나, 보드와 터미널이 같은 규칙을 쓴다
    cmp_impact: {
      type: 'component', t: '다시 볼 곳을 찾는다 — 모으기 · 비추기 · 터미널 도구',
      nodes: [
        {id: 'show', n: '비추기', sub: 'openImpact', row: 0, col: 0},
        {id: 'list', k: 'iface', n: '다시 볼 곳', row: 0, col: 1},
        {id: 'collect', n: '모으기', sub: 'impactOf', row: 0, col: 2},
        {id: 'cli', n: '터미널 도구', l: 'tec', sub: 'ab impact', row: 0, col: 3}
      ],
      groups: [{id: 'engine', n: '그림을 그려 주는 엔진', ids: ['show', 'list', 'collect']}],
      edges: [['collect', 'list', 'provide'], ['show', 'list', 'require'], ['cli', 'collect', 'dep', '같은 규칙']],
      note: '모으는 규칙은 하나다. 보드(비추기)와 터미널 도구가 같은 규칙으로 답한다',
      wide: {note: ''}
    },
    // 도구 셋: 사진은 먼저 따로 찍어 두고, 문서 쓰기는 있는 사진만 넣는다. 점검이 먼저다
    cmp_plan: {
      type: 'component', t: '분석서를 뽑는다 — 점검 · 사진 찍기 · 문서 쓰기',
      nodes: [
        {id: 'check', n: '점검', sub: 'check.mjs', row: 0, col: 0},
        {id: 'write', n: '문서 쓰기', sub: 'plan.mjs', row: 0, col: 1},
        {id: 'pic', k: 'iface', n: '창 사진', row: 0, col: 2},
        {id: 'shot', n: '사진 찍기', sub: 'shots.mjs', row: 0, col: 3}
      ],
      edges: [['shot', 'pic', 'provide'], ['write', 'pic', 'require'], ['write', 'check', 'dep', '먼저 점검']],
      note: '셋 다 보드 내용 파일만 읽는다. 엔진은 건드리지 않는다',
      wide: {note: ''}
    },

    // 데이터 넷
    // ER: 상자와 상자의 M:N을 선 테이블로 풀어 1:M 둘로
    er_create: {
      type: 'er', t: '보드를 만든다 — 선 테이블',
      nodes: [
        {id: 'from', n: '상자', attrs: ['PK id'], row: 0, col: 0},
        {id: 'send', k: 'rel', n: '보낸다', row: 0, col: 1},
        {id: 'line', n: '선', l: 'imp', attrs: ['FK 보내는 상자 id', 'FK 받는 상자 id', '관계'], row: 0, col: 2},
        {id: 'recv', k: 'rel', n: '받는다', row: 1, col: 2},
        {id: 'to', n: '상자', attrs: ['PK id'], row: 1, col: 0}
      ],
      edges: [['from', 'send', 'rel', '', {a: '1'}], ['send', 'line', 'rel', '', {b: 'M'}], ['line', 'recv', 'rel', '', {a: 'M'}], ['recv', 'to', 'rel', '', {b: '1'}]],
      note: '상자와 상자의 다대다(M:N)를 선 테이블 하나로 풀어 일대다(1:M) 둘로 만들었다. FK는 외부 키, PK는 기본 키',
      wide: {note: '', at: {from: [0, 0], send: [0, 1], line: [0, 2], recv: [0, 3], to: [0, 4]}}
    },
    // 객체: 마지막에 본 쪽 하나만 이 브라우저에 남긴다
    obj_follow: {
      type: 'object', t: '따라가며 이해한다 — 마지막에 본 쪽',
      nodes: [
        {id: 'btn', n: '전환 단추 : 귀퉁이 단추', l: 'app', row: 0, col: 0},
        {id: 'last', n: '마지막에 본 쪽 : 저장 칸', l: 'tec', slots: ['열쇠 = 보드 이름', '값 = 만드는 사람'], row: 0, col: 1},
        {id: 'eng', n: '엔진 : 그림을 그려 주는 엔진', l: 'app', row: 1, col: 0},
        {id: 'br', n: '브라우저 : 보는 사람의 브라우저', l: 'tec', row: 1, col: 1}
      ],
      edges: [['btn', 'last', 'link', '누를 때 쓴다'], ['eng', 'last', 'link', '보드를 열 때 읽는다'], ['last', 'br', 'link', '놓이는 곳']],
      note: '열쇠는 보드 이름마다 하나, 값은 처음 보는 사람 · 만드는 사람 가운데 하나. 누가 봤는지는 남기지 않는다',
      wide: {note: '', at: {btn: [0, 0], last: [0, 1], br: [0, 2], eng: [1, 0]}}
    },
    // 객체: 이미 있는 선 한 줄을 거꾸로 따라간다
    obj_impact: {
      type: 'object', t: '다시 볼 곳을 찾는다 — 선 한 줄',
      nodes: [
        {id: 'fn', n: '다시 볼 곳을 찾는다 : 상자', row: 0, col: 0},
        {id: 'line', n: '선 한 줄 : 선', l: 'imp', slots: ['보내는 상자 = 다시 볼 곳을 찾는다', '받는 상자 = 요구가 바뀌면 다시 볼 곳을 알려 준다', '관계 = 실현한다'], row: 1, col: 0},
        {id: 'rq', n: '요구가 바뀌면 다시 볼 곳을 알려 준다 : 요구', l: 'mot', row: 2, col: 0}
      ],
      edges: [['line', 'fn', 'link', '보내는 상자'], ['line', 'rq', 'link', '받는 상자']],
      note: '바뀐 요구에서 선을 거꾸로 따라가면 그 요구를 채우는 쪽이 나온다',
      wide: {note: '', at: {fn: [0, 0], line: [0, 1], rq: [0, 2]}}
    },
    // 자료 흐름도: 문서 항목마다 읽는 보드 칸이 정해져 있다
    dfd_plan: {
      type: 'dfd', t: '분석서를 뽑는다 — 보드 칸에서 문서 항목으로',
      nodes: [
        {id: 'board', k: 'store', n: '보드 내용', row: 0, col: 0},
        {id: 'write', k: 'process', n: '문서 쓰기', row: 1, col: 0},
        {id: 'req', k: 'store', n: '요구사항 분석서', row: 1, col: 1},
        {id: 'plan', k: 'store', n: '프로젝트 관리 계획서', row: 2, col: 1},
        {id: 'user', k: 'ext', n: '만드는 사람', row: 2, col: 0}
      ],
      edges: [
        ['board', 'write', 'dflow', '요구 상자 · 순서도 · 객체 카드 · 데이터 · 판단 열지도'],
        ['write', 'req', 'dflow', '6 요구사항 추적표 · 3.3 동적 분석 · 3.2 CRC 카드'],
        ['write', 'plan', 'dflow', '6.1 산출물 정의 · 7.1 리스크 관리'],
        ['write', 'user', 'dflow', '없는 칸은 [아직]']
      ],
      note: '동그라미는 처리, 위아래 줄만 있는 네모는 저장소, 네모는 바깥. 같은 보드에서는 늘 같은 글이 나온다',
      wide: {note: '', at: {board: [0, 0], write: [0, 1], req: [0, 2], plan: [1, 2], user: [1, 1]}}
    },

    // 확인 넷 — 액티비티 다이어그램
    // 점검에서 잘못이 0개가 되면 올리고, 자동 점검이 초록이면 병합하고, 병합하면 배포된다
    act_deploy: {
      type: 'activity', t: '보드를 만든다 — 점검에서 배포까지',
      lanes: [{id: 'me', n: '만드는 사람', l: 'bus'}, {id: 'ci', n: '공개하고 점검하는 곳', l: 'tec'}],
      nodes: [
        {id: 's', k: 'start', lane: 'me', row: 0},
        {id: 'm', k: 'merge', lane: 'me', row: 1},
        {id: 'check', n: '점검한다', lane: 'me', l: 'bus', row: 2},
        {id: 'd1', k: 'decision', lane: 'me', row: 3},
        {id: 'fix', n: '고친다', lane: 'me', l: 'bus', row: 4},
        {id: 'auto', n: '올리면 자동 점검이 돈다', lane: 'ci', l: 'tec', row: 4},
        {id: 'd2', k: 'decision', lane: 'ci', row: 5},
        {id: 'merge', n: 'main에 병합한다', lane: 'me', l: 'bus', row: 6},
        {id: 'deploy', n: '공개 주소에 배포된다', lane: 'ci', l: 'tec', row: 7},
        {id: 'e', k: 'end', lane: 'ci', row: 8}
      ],
      edges: [['s', 'm'], ['m', 'check'], ['check', 'd1'], ['d1', 'fix', 'flow', '[잘못이 있으면]'], ['fix', 'm'], ['d1', 'auto', 'flow', '[잘못이 0개면]'],
        ['auto', 'd2'], ['d2', 'merge', 'flow', '[초록이면]'], ['d2', 'fix', 'flow', '[잘못이 있으면]'], ['merge', 'deploy'], ['deploy', 'e']],
      note: '자동 점검이 초록이어야 main에 병합된다(예외 없음). 병합한 PR은 서른 개가 넘고, 서른 번 넘게 배포했다',
      wide: {note: ''}
    },
    // 아직 해 보지 않은 시험 — 정해 둔 차례만 점선으로
    act_5sec: {
      type: 'activity', t: '따라가며 이해한다 — 5초 시험(정해 둔 차례)', todo: true,
      nodes: [
        {id: 's', k: 'start', row: 0, col: 0},
        {id: 'm', k: 'merge', row: 1, col: 0},
        {id: 'show', n: '5초 보여 준다', row: 2, col: 0},
        {id: 'hide', n: '화면을 가린다', row: 3, col: 0},
        {id: 'q1', n: '묻는다: 이게 무엇이고, 누구를 돕나요?', row: 4, col: 0},
        {id: 'q2', n: '묻는다: 쓰는 사람은 어떤 차례로 쓰나요?', row: 5, col: 0},
        {id: 'd', k: 'decision', row: 6, col: 0},
        {id: 'fix', n: '막힌 질문에 답하는 그림부터 고친다', row: 6, col: 1},
        {id: 'e', k: 'end', row: 7, col: 0}
      ],
      edges: [['s', 'm'], ['m', 'show'], ['show', 'hide'], ['hide', 'q1'], ['q1', 'q2'], ['q2', 'd'], ['d', 'e', 'flow', '[둘 다 자기 말로 답하면 통과]'], ['d', 'fix', 'flow', '[막힌 질문이 있으면]'], ['fix', 'm']],
      note: '점선은 아직 해 보지 않았다는 표시: 방법만 정했고, 사람에게 해 본 기록은 없다'
    },
    // 자동 시험: 작은 보드에서 다시 볼 곳을 규칙대로 모으는지
    act_t_impact: {
      type: 'activity', t: '다시 볼 곳을 찾는다 — 영향 시험',
      nodes: [
        {id: 's', k: 'start', row: 0, col: 0},
        {id: 'in', k: 'object', n: '작은 보드: 상자 일곱 · 선 여섯', row: 1, col: 0},
        {id: 'run', n: '다시 볼 곳을 모은다', row: 2, col: 0},
        {id: 'c1', n: '이어진 상자를 두 걸음까지 따라가는지 본다', row: 3, col: 0},
        {id: 'c2', n: '목표에서 멈추고 더 번지지 않는지 본다', row: 4, col: 0},
        {id: 'c3', n: '객체 · 데이터 · 순서도 · 시험이 함께 나오는지 본다', row: 5, col: 0},
        {id: 'd', k: 'decision', row: 6, col: 0},
        {id: 'stop', n: '자동 점검이 멈춘다', l: 'imp', row: 6, col: 1},
        {id: 'e', k: 'end', row: 7, col: 0},
        {id: 'x', k: 'flowend', row: 7, col: 1}
      ],
      edges: [['s', 'in', 'oflow'], ['in', 'run', 'oflow'], ['run', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'd'], ['d', 'e', 'flow', '[맞으면]'], ['d', 'stop', 'flow', '[다르면]'], ['stop', 'x']],
      note: '올릴 때마다 자동으로 돈다',
      wide: {note: ''}
    },
    // 자동 시험: 보드 둘에서 문서를 뽑아 차례 · 빈칸 · 그림 · 견본을 본다
    act_t_plan: {
      type: 'activity', t: '분석서를 뽑는다 — 빈칸은 [아직]',
      nodes: [
        {id: 's', k: 'start', row: 0, col: 0},
        {id: 'in', k: 'object', n: '보드 둘', row: 1, col: 0},
        {id: 'run', n: '문서를 뽑는다', row: 2, col: 0},
        {id: 'c1', n: '항목 차례를 본다', row: 3, col: 0},
        {id: 'c2', n: '빈칸이 [아직]으로 남는지 본다', row: 4, col: 0},
        {id: 'c3', n: '그림 자리를 본다', row: 5, col: 0},
        {id: 'c4', n: '견본과 같은지 본다', row: 6, col: 0},
        {id: 'd', k: 'decision', row: 7, col: 0},
        {id: 'stop', n: '자동 점검이 멈춘다', l: 'imp', row: 7, col: 1},
        {id: 'e', k: 'end', row: 8, col: 0},
        {id: 'x', k: 'flowend', row: 8, col: 1}
      ],
      edges: [['s', 'in', 'oflow'], ['in', 'run', 'oflow'], ['run', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'd'], ['d', 'e', 'flow', '[맞으면]'], ['d', 'stop', 'flow', '[다르면]'], ['stop', 'x']],
      note: '보드를 고치면 견본도 다시 뽑아 함께 올린다',
      wide: {note: ''}
    },

    // 타이밍: 그림 있는 상자를 누르면 누가 언제 무엇을 하나 (engine/v1/board.js — openPanel · askDia · inWire)
    tm_press: {
      type: 'timing', t: '그림 있는 상자를 눌렀을 때',
      lanes: [{id: 'viewer', n: '보는 사람'}, {id: 'web', n: '보드 화면'}, {id: 'dia', n: '그리개', l: 'tec'}],
      events: [
        ['처음', 'web', '보드 내용을 읽어 화면을 그린다'],
        ['고를 때', 'viewer', '그림 있는 상자를 누른다', {press: true}],
        ['곧바로', 'web', '옆 창을 열고 글을 띄운다'],
        ['곧이어', 'dia', '내용으로 그림을 그린다'],
        ['곧이어', 'web', '그림 자리를 채운다'],
        ['더 볼 때', 'viewer', '그림 속 이름을 누른다', {press: true}],
        ['곧바로', 'web', '그 상자 속으로 들어간다']
      ]
    }
  });
})(window.BOARD = window.BOARD || {});
