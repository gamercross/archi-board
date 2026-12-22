/*! seal.js — 설계도 종이배 모자를 쓴 하프물범을 한 자리에서 움직이게 한다. MIT License
 * 그림은 AI로 그린 그림(나노바나나)을 선 따기로 오린 것이다(seal-art.js). 새로 그린 것은 없다.
 * 바깥 라이브러리 없음. 움직임은 그 자리 안에서만: 몫(몸 · 눈 · 모자)의 transform 만 바꾸고 자리의 크기는 건드리지 않는다.
 *
 *   <script src="seal-art.js"></script><script src="seal.js"></script>
 *   var s = seal.mount(element, { pose: 'rest', size: 320 });
 *   s.set('curious');                      // 살짝 눌림 → 바뀜 → 폈다가 제자리 (0.34초)
 *   s.say('이 칸이 바뀌었어요. 고칠까요?', { actions: [{ label: '고쳐', press: fn }], side: 'right' });
 *   s.say('');                             // 말풍선 치우기
 *   s.off();                               // 끄기: 그림 · 시계 · 듣개를 모두 거둔다
 *
 * 자세: rest 쉬기 · walk 걷기 · peek 빼꼼 · point 가리키기 · curious 궁금 · jump 뛰기(찾았다) · work 일하기 · sleep 잠 · hello 인사
 * 고름: size(px, 없으면 자리의 너비) · fit('auto' | 'frame' 모든 자세가 같은 크기 | 'pose' 자세를 꽉 차게 | 'head' 얼굴과 모자만)
 *       edge(false 면 빼꼼의 가장자리 줄을 그리지 않는다 — 카드의 테두리가 그 줄일 때) · label(그림의 이름)
 *       flip(true 면 좌우로 뒤집어 놓는다 — 그림은 그대로, 놓는 방향만. set(자세, { flip: true }) 로도)
 * 멈춤: 「움직임 줄이기」(prefers-reduced-motion)면 멈춘 그림, 탭이 가려지거나 화면 밖이면 멈춘다. seal.motion(false) 로도 멈춘다.
 */
;(function (root) {
  'use strict';
  var S = root.seal = root.seal || {};
  var doc = root.document, F = 480, GROUND = 476; // 틀: 모든 자세가 같은 크기로 들어가는 네모(뛰기의 뜀까지), 발밑 높이
  var ALIAS = { '쉬기': 'rest', '걷기': 'walk', '빼꼼': 'peek', '가리키기': 'point', '궁금': 'curious', '뛰기': 'jump', '찾았다': 'jump', '일하기': 'work', '잠': 'sleep', '인사': 'hello' };
  var all = [], uid = 0, forced = null, wired = false, mq = null;

  var CSS = [
    '.seal{position:relative;display:block;line-height:0;-webkit-tap-highlight-color:transparent}',
    '.seal-svg{display:block;width:100%;height:100%;overflow:visible}',
    '.seal-svg.seal-crop{overflow:hidden}',
    // 쉬기: 숨(2.6초에 한 번) · 모자는 반 박자(0.65초) 늦게 따라온다 · 눈 깜빡임
    '@keyframes seal-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(.992,1.02)}}',
    '@keyframes seal-follow{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(var(--seal-lift)*-1))}}',
    '@keyframes seal-blink{0%,100%{transform:scaleY(1)}38%,62%{transform:scaleY(.08)}}',
    '.seal-body{animation:seal-breathe 2.6s ease-in-out infinite}',
    '.seal-hat{animation:seal-follow 2.6s ease-in-out -1.95s infinite}',
    '.seal-blink .seal-eye{animation:seal-blink .22s ease-in-out}',
    // 자세가 바뀔 때: 눌림(0.11초) → 바뀜 → 폈다가 제자리(0.23초). 모자는 앞 자세의 자리에서 미끄러져 온다
    '.seal-out .seal-sq{transform:scale(1.07,.9);transition:transform .11s ease-in}',
    '@keyframes seal-in{0%{transform:scale(1.07,.9)}48%{transform:scale(.955,1.06)}100%{transform:scale(1,1)}}',
    '@keyframes seal-hat-in{0%{transform:translate(var(--seal-hx),var(--seal-hy))}100%{transform:translate(0,0)}}',
    '.seal-in .seal-sq{animation:seal-in .23s ease-out both}',
    '.seal-in .seal-hatf{animation:seal-hat-in .23s cubic-bezier(.3,.9,.4,1) both}',
    // 걷기: 제자리에서 뒤뚱
    '@keyframes seal-waddle{0%,100%{transform:translateY(0) rotate(-2.2deg)}25%,75%{transform:translateY(-5px) rotate(0deg)}50%{transform:translateY(0) rotate(2.2deg)}}',
    '.seal-p-walk .seal-mv{animation:seal-waddle 1s ease-in-out infinite}',
    '.seal-p-walk .seal-body{animation:none}',
    '.seal-p-walk .seal-hat{animation:seal-follow .5s ease-in-out -.36s infinite}',
    // 빼꼼: 앞발이 먼저 걸리고 머리가 가장자리 뒤에서 올라온다. 그 뒤로는 살짝 내려갔다 올라온다
    '@keyframes seal-rise{0%{transform:translateY(var(--seal-rise))}72%{transform:translateY(-5px)}100%{transform:translateY(0)}}',
    '@keyframes seal-paws{0%{transform:translateY(18px);opacity:0}100%{transform:translateY(0);opacity:1}}',
    '@keyframes seal-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}',
    '.seal-rise{animation:seal-rise .46s cubic-bezier(.25,.8,.35,1) .14s both}',
    '.seal-paws{animation:seal-paws .2s ease-out both}',
    '.seal-bob{animation:seal-bob 3.4s ease-in-out .8s infinite}',
    // 가리키기: 가리키는 쪽으로 두 번 콕콕
    '@keyframes seal-nudge{0%,58%,100%{transform:translateX(0)}68%{transform:translateX(8px)}77%{transform:translateX(0)}86%{transform:translateX(6px)}95%{transform:translateX(0)}}',
    '.seal-p-point .seal-mv{animation:seal-nudge 2.6s ease-in-out infinite}',
    // 궁금: 갸웃. 모자는 조금 미끄러진다
    '@keyframes seal-tilt{0%,82%,100%{transform:rotate(0deg)}14%,52%{transform:rotate(-6deg)}68%{transform:rotate(1.5deg)}}',
    '@keyframes seal-slip{0%,84%,100%{transform:translate(0,0)}22%,54%{transform:translate(-5px,2px)}70%{transform:translate(1.5px,0)}}',
    '.seal-p-curious .seal-mv{animation:seal-tilt 3.6s ease-in-out infinite}',
    '.seal-p-curious .seal-hat{animation:seal-slip 3.6s ease-in-out infinite}',
    // 뛰기(찾았다): 웅크림 → 뜀 → 내려앉음. 모자는 머리에 앉아 있다가 뜨고(그림 속 그 자리), 머리에 다시 앉는다
    '@keyframes seal-hop{0%,46%,100%{transform:translateY(0) scale(1,1)}6%{transform:translateY(0) scale(1.05,.93)}17%{transform:translateY(-27px) scale(.96,1.05)}22%{transform:translateY(-31px) scale(1,1)}32%{transform:translateY(0) scale(1.06,.92)}39%{transform:translateY(0) scale(.985,1.025)}}',
    '@keyframes seal-hat-hop{0%,7%,50%,100%{transform:translate(var(--seal-sx),var(--seal-sy)) rotate(var(--seal-sr))}20%{transform:translate(0,-5px) rotate(-4deg)}31%{transform:translate(0,0) rotate(0deg)}43%{transform:translate(var(--seal-sx),calc(var(--seal-sy) + 4px)) rotate(var(--seal-sr))}}',
    '.seal-p-jump .seal-mv{animation:seal-hop 2.8s ease-in-out infinite}',
    '.seal-p-jump .seal-hat{animation:seal-hat-hop 2.8s ease-in-out infinite}',
    '.seal-p-jump .seal-body{animation:none}',
    // 잠: 종이배가 물 위처럼 흔들리고, 숨은 느리게
    '@keyframes seal-rock{0%,100%{transform:translateY(0) rotate(-1.8deg)}50%{transform:translateY(3px) rotate(1.8deg)}}',
    '@keyframes seal-snooze{0%,100%{transform:scale(1,1)}50%{transform:scale(1,1.014)}}',
    '.seal-p-sleep .seal-mv{animation:seal-rock 4s ease-in-out infinite}',
    '.seal-p-sleep .seal-body{animation:seal-snooze 4s ease-in-out infinite}',
    '.seal-p-sleep .seal-hat{animation:none}',
    // 멈춤
    '.seal-paused *{animation-play-state:paused!important}',
    '.seal-still *,.seal-still{animation:none!important;transition:none!important}',
    '@media (prefers-reduced-motion:reduce){.seal *{animation:none!important;transition:none!important}}',
    // 말풍선: 색은 변수로 바꾼다(없으면 물범의 크림 · 남색 — 대비 16:1)
    '.seal-say{position:absolute;z-index:2;box-sizing:border-box;width:max-content;max-width:min(280px,calc(100vw - 32px));padding:12px 14px;border-radius:12px;font-size:16px;line-height:1.5;font-weight:600;text-align:left;word-break:keep-all;overflow-wrap:anywhere;',
    'background:var(--seal-say-bg,#f7f2e3);color:var(--seal-say-ink,#0e1529);border:2px solid var(--seal-say-edge,transparent);animation:seal-say-in .16s ease-out both}',
    '@keyframes seal-say-in{0%{opacity:0}100%{opacity:1}}',
    '.seal-say p{margin:0}',
    '.seal-say-top{bottom:calc(100% + 8px);left:50%;transform:translateX(-50%)}',
    '.seal-say-bottom{top:calc(100% + 8px);left:50%;transform:translateX(-50%)}',
    '.seal-say-right{left:calc(100% + 8px);top:10%}',
    '.seal-say-left{right:calc(100% + 8px);top:10%}',
    '.seal-say-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '.seal-say-b:first-child{margin-top:0}',
    '.seal-say button{font:inherit;font-weight:600;min-height:44px;min-width:44px;padding:0 14px;border:0;border-radius:10px;cursor:pointer;white-space:nowrap;background:var(--seal-btn-bg,#0e1529);color:var(--seal-btn-ink,#f7f2e3)}',
    '.seal-say button:hover{background:var(--seal-btn-bg2,#273d68)}',
    '.seal-say button:focus-visible{outline:3px solid var(--seal-focus,#273d68);outline-offset:3px}'
  ].join('\n');

  function art() { if (!S.art || !S.art.poses) throw new Error('seal: seal-art.js 를 먼저 불러 주세요'); return S.art; }
  function idOf(p) { p = ALIAS[p] || p; if (!art().poses[p]) throw new Error('seal: 없는 자세 "' + p + '" (있는 것: ' + Object.keys(art().poses).join(' · ') + ')'); return p; }
  function still() { return forced === false || !!(mq && mq.matches); }
  var n1 = function (v) { return Math.round(v * 10) / 10; };
  // 한 점(x, y)을 축으로 도는 묶음: 바깥에서 옮기고 안에서 되돌려, 가운데 묶음의 transform 은 그 점이 원점이다
  function piv(x, y, cls, inner) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ')"><g class="' + cls + '"><g transform="translate(' + n1(-x) + ' ' + n1(-y) + ')">' + inner + '</g></g></g>'; }

  // 얼굴과 모자만 담는 네모 (작은 크기에서 종이배가 보이게). 눈이 없는 자세(뛰기 · 잠)는 자세 전체
  function headBox(a) {
    var h = a.box.hat, e = a.box.eyes; if (!h || !e) return null;
    var eh = e[3] - e[1], x0 = Math.min(h[0], e[0] - 24), x1 = Math.max(h[2], e[2] + 24), y0 = Math.min(h[1], e[1]), y1 = Math.max(h[3], e[3] + eh * 1.5 + 14);
    if (a.edgeY) y1 = Math.min(y1, a.edgeY + 12);
    var side = Math.max(x1 - x0, y1 - y0) + 10; return [(x0 + x1 - side) / 2, (y0 + y1 - side) / 2, side];
  }
  function place(a, fit) {
    if (fit === 'head') { var hb = headBox(a); if (hb) { var k = F / hb[2]; return { k: k, tx: -hb[0] * k, ty: -hb[1] * k }; } fit = 'pose'; }
    if (fit === 'pose') { var side = Math.max(a.w, a.h), kk = F / side; return { k: kk, tx: (F - a.w * kk) / 2, ty: F - a.h * kk }; }
    return { k: 1, tx: (F - a.w) / 2, ty: (a.edgeY || a.flush ? F : GROUND) - a.h };
  }

  function mount(el, o) {
    if (!el) throw new Error('seal: 놓을 자리가 없습니다');
    o = o || {}; wire();
    var st = { pose: idOf(o.pose || 'rest'), o: o, flip: !!o.flip, timers: {}, seen: true, id: ++uid, T: null };
    var box = st.box = doc.createElement('div'); box.className = 'seal';
    if (o.size) { box.style.width = o.size + 'px'; box.style.height = o.size + 'px'; } else { box.style.width = '100%'; box.style.aspectRatio = '1 / 1'; }
    el.appendChild(box); draw(st, false); all.push(st);
    if (root.IntersectionObserver) { st.io = new root.IntersectionObserver(function (es) { st.seen = es[es.length - 1].isIntersecting; sync(st); }); st.io.observe(box); }
    sync(st);
    var h = {
      el: box,
      set: function (pose, opt) { set(st, pose, opt); return h; },
      say: function (text, opt) { say(st, text, opt); return h; },
      off: function () { off(st); }
    };
    Object.defineProperty(h, 'pose', { get: function () { return st.pose; } });
    // 발밑이 자리의 위에서 몇 px 에 있나 (카드 테두리 위에 세울 때 쓴다). 빼꼼은 가장자리 줄의 높이
    Object.defineProperty(h, 'foot', { get: function () { var a = art().poses[st.pose]; return (a.edgeY ? st.T.ty + a.edgeY * st.T.k : st.T.ty + a.h * st.T.k) / F * box.clientHeight; } });
    return h;
  }

  function fitOf(st) { var f = st.o.fit || 'auto'; if (f !== 'auto') return f; var w = st.o.size || st.box.clientWidth || 320; return w < 64 ? 'head' : 'frame'; }

  function draw(st, entering, from) {
    var A = art(), a = A.poses[st.pose], fit = fitOf(st), T = st.T = place(a, fit), col = A.color, cid = 'seal-clip-' + st.id;
    var parts = {}, order = [];
    a.parts.forEach(function (p) { if (!parts[p[0]]) { parts[p[0]] = []; order.push(p[0]); } parts[p[0]] = parts[p[0]].concat(p[1]); });
    var paths = function (name) { return (parts[name] || []).map(function (l) { return '<path fill="' + col[l[0]] + '" fill-rule="evenodd" d="' + l[1] + '"/>'; }).join(''); };
    var eyes = (parts.eyes || []).map(function (l, i) { var c = a.eye[i]; return '<g transform="translate(' + c[0] + ' ' + c[1] + ')"><g class="seal-eye"><path transform="translate(' + (-c[0]) + ' ' + (-c[1]) + ')" fill="' + col[l[0]] + '" d="' + l[1] + '"/></g></g>'; }).join('');
    var b = a.box.body, hb = a.box.hat, inner = '', head = '';
    order.forEach(function (name) {
      if (name === 'eyes') return;
      if (name === 'body') head += piv((b[0] + b[2]) / 2, a.edgeY || b[3], 'seal-body', paths('body') + eyes);
      else if (name === 'hat') head += '<g class="seal-hatf">' + piv((hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2, 'seal-hat', paths('hat')) + '</g>';
      else { if (head) { inner += wrapHead(head); head = ''; } if (name !== 'edge' || st.o.edge !== false) inner += '<g class="seal-' + name + '">' + paths(name) + '</g>'; }
    });
    function wrapHead(h) { // 빼꼼: 머리와 모자는 가장자리 줄 위에서만 보인다
      return a.edgeY ? '<clipPath id="' + cid + '"><rect x="-400" y="-600" width="' + (a.w + 800) + '" height="' + n1(a.edgeY + 600) + '"/></clipPath><g clip-path="url(#' + cid + ')"><g class="seal-rise"><g class="seal-bob">' + h + '</g></g></g>' : h;
    }
    if (head) inner += wrapHead(head);
    var vars = '--seal-lift:' + n1(Math.max(2, ((a.edgeY || b[3]) - hb[3]) * 0.02)) + 'px;--seal-rise:' + n1((a.edgeY || a.h) - hb[1] + 10) + 'px';
    if (a.seat) vars += ';--seal-sx:' + a.seat[0] + 'px;--seal-sy:' + a.seat[1] + 'px;--seal-sr:' + a.seat[2] + 'deg';
    // 모자가 앞 자세의 자리에서 온다 (같은 모자로 보이게)
    var hc = { x: T.tx + (hb[0] + hb[2]) / 2 * T.k, y: T.ty + (hb[1] + hb[3]) / 2 * T.k }; if (st.flip) hc.x = F - hc.x;
    if (from) vars += ';--seal-hx:' + n1((from.x - hc.x) / T.k * (st.flip ? -1 : 1)) + 'px;--seal-hy:' + n1((from.y - hc.y) / T.k) + 'px';
    st.hat = hc;
    var label = st.o.label || ('하프물범 · ' + a.ko);
    st.box.classList.toggle('seal-still', !!still());
    var old = st.box.querySelector('.seal-svg'), tmp = doc.createElement('div');
    tmp.innerHTML = '<svg class="seal-svg seal-p-' + st.pose + (entering ? ' seal-in' : '') + (fit === 'head' && headBox(a) ? ' seal-crop' : '') + '" viewBox="0 0 ' + F + ' ' + F + '" role="img" aria-label="' + label.replace(/"/g, '&quot;') + '" style="' + vars + '"><g transform="' + (st.flip ? 'translate(' + F + ' 0) scale(-1 1) ' : '') + 'translate(' + n1(T.tx) + ' ' + n1(T.ty) + ') scale(' + Math.round(T.k * 1000) / 1000 + ')">' +
      piv(a.w / 2, a.h, 'seal-sq', piv(a.w / 2, a.h, 'seal-mv', inner)) + '</g></svg>';
    var svg = tmp.firstChild; if (old) st.box.replaceChild(svg, old); else st.box.insertBefore(svg, st.box.firstChild);
    st.svg = svg; blinkSoon(st);
  }

  // set(자세) · set(자세, 바뀌는 순간 부를 것) · set(자세, { flip: 좌우로 뒤집어 놓기, swap: 바뀌는 순간 부를 것 })
  function set(st, pose, opt) {
    pose = idOf(pose); clearTimeout(st.timers.swap);
    var onSwap = typeof opt === 'function' ? opt : opt && opt.swap, flip = !!(opt && opt.flip);
    if (pose === st.pose && flip === !!st.flip) { if (onSwap) onSwap(); return; }
    var go = function (enter) { var from = st.hat; st.pose = pose; st.flip = flip; if (onSwap) onSwap(); draw(st, enter, enter ? from : null); sync(st); };
    if (still() || st.off || doc.hidden) { go(false); return; }
    st.svg.classList.add('seal-out');
    st.timers.swap = setTimeout(function () { go(true); }, 110);
  }

  function blinkSoon(st) {
    clearTimeout(st.timers.blink); clearTimeout(st.timers.open);
    if (st.off || !running(st) || !art().poses[st.pose].eye.length) return;
    st.timers.blink = setTimeout(function () { // 4 ~ 7초마다
      st.svg.classList.add('seal-blink');
      st.timers.open = setTimeout(function () { st.svg.classList.remove('seal-blink'); blinkSoon(st); }, 240);
    }, 4000 + Math.random() * 3000);
  }
  function running(st) { return !still() && !doc.hidden && st.seen; }
  function sync(st) {
    if (st.off) return;
    st.box.classList.toggle('seal-still', !!still());
    st.box.classList.toggle('seal-paused', !still() && (doc.hidden || !st.seen));
    blinkSoon(st);
  }

  function say(st, text, opt) {
    opt = opt || {};
    var had = st.bubble, hadFocus = had && had.contains(doc.activeElement), acts = opt.actions || [];
    if (had) { had.remove(); st.bubble = null; }
    if (!text && !acts.length) return;
    var b = st.bubble = doc.createElement('div'); b.className = 'seal-say seal-say-' + (opt.side || st.o.side || 'top');
    b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
    if (text) { var p = doc.createElement('p'); p.textContent = text; b.appendChild(p); }
    if (acts.length) {
      var row = doc.createElement('div'); row.className = 'seal-say-b';
      acts.forEach(function (a) { var bt = doc.createElement('button'); bt.type = 'button'; bt.textContent = a.label; if (a.press) bt.addEventListener('click', a.press); row.appendChild(bt); });
      b.appendChild(row);
    }
    st.box.appendChild(b); fitSay(st);
    // 자판으로 누르던 사람은 다음 말풍선의 첫 단추에서 이어 간다 (화면은 밀지 않는다)
    if ((hadFocus || opt.focus) && acts.length) b.querySelector('button').focus({ preventScroll: true });
  }

  function fitSay(st) {
    var b = st.bubble; if (!b) return; b.style.marginLeft = '';
    var r = b.getBoundingClientRect(), w = doc.documentElement.clientWidth, dx = r.left < 8 ? 8 - r.left : r.right > w - 8 ? w - 8 - r.right : 0;
    if (dx) b.style.marginLeft = Math.round(dx) + 'px';
  }

  function off(st) {
    if (st.off) return; st.off = true;
    for (var k in st.timers) clearTimeout(st.timers[k]);
    if (st.io) st.io.disconnect();
    st.box.remove(); all.splice(all.indexOf(st), 1);
  }

  function wire() {
    if (wired) return; wired = true;
    var s = doc.createElement('style'); s.id = 'seal-style'; s.textContent = CSS; doc.head.appendChild(s);
    mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var each = function () { all.forEach(sync); };
    doc.addEventListener('visibilitychange', each);
    root.addEventListener('resize', function () { all.forEach(fitSay); });
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', each); else if (mq.addListener) mq.addListener(each); }
  }

  S.mount = mount;
  S.poses = function () { var p = art().poses; return Object.keys(p).map(function (id) { return { id: id, ko: p[id].ko }; }); };
  // seal.motion(false) 모두 멈춘 그림으로 · seal.motion(true) 다시 움직임 · seal.motion(null) 기기 설정을 따름
  S.motion = function (on) { forced = on === false ? false : on === true ? true : null; all.forEach(sync); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
