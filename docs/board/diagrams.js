// archi-board 자기 자신의 다이어그램 — 내용만 적고, 그림은 엔진(engine/v1/diagram.js)이 그린다.
// 지금은 board-data.js 옆에 따로 둔다(board-data.js 다음에 불러온다). 나중에 board-data.js의 diagrams 칸으로 합친다.
// 적는 법 · 표기 표: skills/archi-board/references/diagrams.md
//
// 어긋나지 않게 한곳에만 적는다:
//   클래스  — cls_model 한 곳에 모두 적고, 그림마다 from · pick으로 골라 쓴다(전체 한 장은 개념 수준, 기능별은 타입까지).
//   시퀀스  — 순서도(usecases)에서 저절로(of). 순서도에 없는 것만 손으로 적는다(seq_plan).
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
        {id: 'uc', n: '순서도', l: 'app', attrs: ['제목: String', '세로 줄: String [1..*]', '칸: 칸 [1..*]'], ops: ['이야기 열기(장면: Integer)']},
        {id: 'imp', n: '다시 볼 곳', l: 'imp', attrs: ['이어진 상자: String [0..*]', '객체 · 데이터: String [0..*]', '순서도: String [0..*]', '시험 · 코드: String [0..*]'], ops: ['비추기()']},
        {id: 'doc', n: '문서', l: 'app', abstract: true, attrs: ['항목 차례: String [1..*]', '남은 칸: String [0..*]', '붙일 그림: String [0..*]'], ops: ['머리 쓰기(번호: String, 제목: String)', '아직 남기기(무엇: String): String', '글로 내기(): String']},
        {id: 'plan', n: '프로젝트 관리 계획서', l: 'app', attrs: ['서론 · 개발 계획', '팀 · 품질 · 환경', '산출물 · 리스크']},
        {id: 'reqdoc', n: '요구사항 분석서', l: 'app', attrs: ['행위자 · 유즈케이스', '정적 · 동적 모델', '제약 · 추적표']},
        {id: 'shot', n: '창 사진', l: 'tec', attrs: ['창 id: String', '파일: String']},
        {id: 'flow', n: '흐름', l: 'app', attrs: ['말: String', '돌아가는 높이: Integer']}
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
        ['board', 'uc', 'comp', '가진다', {a: '1', b: '0..*'}],
        ['uc', 'frame', 'dir', '놓인다', {b: '1'}],
        ['imp', 'rel', 'dep', '따라간다'],
        ['imp', 'el', 'dir', '모은다', {b: '1..*'}],
        ['doc', 'board', 'dep', '읽는다'],
        ['doc', 'shot', 'agg', '넣는다', {b: '0..*'}],
        ['plan', 'doc', 'gen'],
        ['reqdoc', 'doc', 'gen'],
        ['shot', 'frame', 'dir', '찍는다', {b: '1'}],
        ['frame', 'frame', 'assoc', '이어진다', {a: '0..*', ra: '앞', b: '0..*', rb: '뒤', cls: 'flow', side: 'l'}]   // 회귀 연관에 매단 연관 클래스 — 창 사이 흐름(flows)
      ]
    },

    // ───────── 전체 한 장 — 개념 수준: 중요한 클래스와 관계, 칸에는 이름과 대표 속성 · 오퍼레이션만 ─────────
    cls_all: {
      type: 'class', t: 'archi-board 전체 클래스', from: 'cls_model', detail: 'concept', drop: ['flow', 'frame>frame', 'el>el'],
      at: {doc: [0, 0], board: [0, 1], step: [0, 2], uc: [0, 3],
           plan: [1, 0], shot: [1, 1], frame: [1, 2], imp: [1, 3],
           reqdoc: [2, 0], req: [2, 1], el: [2, 2], rel: [2, 3]},
      note: '기능별 네 장은 이 그림에서 골라 타입까지 적은 것이다',
      // 발표 칸(가로로 긴 자리)에서는 이름만 남긴다 — 열두 클래스의 속성까지는 그 칸에 들어가지 않는다
      wide: {detail: 'name', note: ''}
    },

    // ───────── 기능 1 · 보드를 만든다 ─────────
    cls_create: {
      type: 'class', t: '보드를 만든다 — 보드 · 창 · 상자 · 선', from: 'cls_model', pick: ['board', 'frame', 'rel', 'el'], drop: ['frame>frame'],
      at: {board: [0, 0], frame: [0, 1], rel: [1, 0], el: [1, 1]},
      // 발표 칸에서는 개념만 — 클래스 넷과 담는다 · 잇는다. 회귀 연관은 세운 그림에만 둔다
      wide: {detail: 'concept', max: 3, note: '', drop: ['frame>frame', 'el>el'], at: {board: [0, 0], frame: [0, 1], el: [0, 2], rel: [0, 3]}},
      note: '창 하나에 상자는 0개 이상(0..*), 선 하나는 상자 둘(2)을 잇는다. 상자는 다른 상자를 단계로 품을 수 있다(회귀 연관)'
    },
    seq_create: {type: 'sequence', of: 'uc_create'},
    act_create: {type: 'activity', of: 'uc_create'},

    // ───────── 기능 2 · 따라가며 이해한다 ─────────
    cls_follow: {
      type: 'class', t: '따라가며 이해한다 — 걸음 · 창 · 상자', from: 'cls_model', pick: ['board', 'step', 'flow', 'frame', 'el'], drop: ['el>el'],
      at: {board: [0, 1], step: [0, 2], flow: [1, 0], frame: [1, 1], el: [1, 2]},
      wide: {detail: 'concept', max: 2, note: ''},
      note: '걸음마다 비출 창은 하나 이상(1..*), 켤 상자는 없어도 된다(0..*). 흐름은 창과 창 사이 연관에 매단 연관 클래스다'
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
    // 순서도에 없는 차례라 손으로 적는다 — 스킬 절차서의 "계획서 뽑기" (SKILL.md · scripts/plan.mjs). 이름을 안 적은 줄은 보드의 세로 줄(lanes) 이름을 쓴다
    seq_plan: {
      type: 'sequence', t: '분석서를 뽑는다 — 점검하고, 찍고, 뽑는다',
      lifelines: [
        {id: 'builder', k: 'actor', l: 'bus'},
        {id: 'agent', k: 'actor', l: 'bus'},
        {id: 'checker', l: 'app'},
        {id: 'shots', n: '창 사진 찍기', l: 'app'},
        {id: 'plan', n: '계획서 뽑기', l: 'app'}
      ],
      msgs: [
        ['builder', 'agent', '보드로 계획서 만들어 줘'],
        ['agent', 'checker', '먼저 점검한다'],
        ['checker', 'agent', '잘못이 0개라고 알린다', {r: true}],
        ['agent', 'shots', '창마다 사진을 찍는다'],
        ['agent', 'plan', '두 문서를 뽑는다'],
        ['plan', 'plan', '보드를 읽어 항목 차례로 쓴다'],
        ['plan', 'agent', '계획서 · 분석서와 [아직] 줄', {r: true}],
        ['agent', 'builder', '[아직] 줄을 그대로 알린다', {r: true}]
      ],
      frames: [{k: 'opt', from: 3, to: 3, guard: '사진 찍는 도구가 있으면'}]
    },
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
    }
  });
})(window.BOARD = window.BOARD || {});
