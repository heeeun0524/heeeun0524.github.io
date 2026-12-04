/* =========================================================
   홈 첫 화면: 게임 메뉴 (허브)
   - 게임 첫 화면처럼 큰 말풍선 버튼을 골라 각 방(페이지)으로 들어가요.
   - 마우스로 고르거나, 방향키로 고르고 Enter 로 들어가요.
   - 방에서는 왼쪽 아래 '메뉴로' 버튼이나 Esc 키로 이 화면에 돌아와요 (js/common.js 의 setupPadBar).
   ★ 버튼 글자·연결할 페이지·색은 index.html 의 .hub-btn 에서 바꿔요
   ========================================================= */

(function () {
  const hub = document.getElementById('hub');
  if (!hub) return;
  const btns = [...hub.querySelectorAll('.hub-btn')];
  let current = btns.findIndex(b => b.classList.contains('main'));
  if (current < 0) current = 0;

  // ---- 위쪽 상태 줄: 한국 시간 시계 + 생일까지 남은 날 ----
  const clock = document.getElementById('hub-clock');
  const dday = document.getElementById('hub-dday');
  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  function tick() {
    const k = new Date(Date.now() + 9 * 3600e3);          // 한국 시간 (UTC+9)
    const two = n => String(n).padStart(2, '0');
    if (clock) clock.textContent = `${two(k.getUTCMonth() + 1)}/${two(k.getUTCDate())} ${DAYS[k.getUTCDay()]}  ${two(k.getUTCHours())}:${two(k.getUTCMinutes())}`;
    if (dday) {
      const left = typeof daysLeft === 'function' ? daysLeft(Date.now()) : 0;
      dday.textContent = left > 0 ? `D-${left}` : left === 0 ? 'TODAY ✦' : 'THANK YOU ✦';
    }
  }
  tick();
  setInterval(tick, 10000);

  // ---- 고르기: 선택된 버튼에 모서리 괄호가 깜빡여요 ----
  function select(i, focus) {
    current = i;
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    if (focus) btns[i].focus({ preventScroll: true });
  }
  select(current, false);
  btns.forEach((b, i) => {
    b.addEventListener('mouseenter', () => select(i, false));
    b.addEventListener('focus', () => select(i, false));
  });

  // ---- 들어가기: 버튼이 꾹 눌렸다가, 그 자리로 빨려 들어가요 ----
  function enter(b) {
    const href = b.getAttribute('href');
    if (!href) return;
    if (href.startsWith('#')) {                            // 같은 페이지 안 (예: 아래 홈 둘러보기)
      document.querySelector(href)?.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' });
      return;
    }
    try { playSound('sounds/pop.wav', 0.35); } catch (e) {}
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (CALM) { location.href = href; return; }
    b.classList.add('press');
    setTimeout(() => zoomTo(href, x, y), 180);
  }
  btns.forEach(b => b.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey) return;                    // 새 탭으로 열기는 그대로
    e.preventDefault();
    e.stopPropagation();                                   // 별똥별 전환 대신 줌인 전환을 써요
    enter(b);
  }));

  // ---- 방향키: 화면에서 그 방향으로 가장 가까운 버튼으로 ----
  function move(dx, dy) {
    const a = btns[current].getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = -1, bestScore = Infinity;
    btns.forEach((b, i) => {
      if (i === current) return;
      const r = b.getBoundingClientRect();
      const vx = r.left + r.width / 2 - ax, vy = r.top + r.height / 2 - ay;
      const along = vx * dx + vy * dy;                     // 가려는 방향으로 얼마나 가는지
      if (along <= 4) return;
      const side = Math.abs(vx * dy - vy * dx);            // 옆으로 얼마나 벗어나는지
      const score = along + side * 2;
      if (score < bestScore) { bestScore = score; best = i; }
    });
    if (best >= 0) select(best, true);
  }
  const hubInView = () => hub.getBoundingClientRect().bottom > innerHeight * 0.5 && hub.getBoundingClientRect().top < innerHeight * 0.5;
  document.addEventListener('keydown', e => {
    if (!hubInView() || document.documentElement.classList.contains('locked')) return;
    if (!hub.classList.contains('ready')) return;           // 아직 다이어리·촛불 화면이면 무시
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir) { e.preventDefault(); move(...dir); }
    else if (e.key === 'Enter' && document.activeElement === document.body) { e.preventDefault(); enter(btns[current]); }
  });

  // ---- 도움말 ----
  const help = document.getElementById('hub-help');
  const helpBtn = document.getElementById('hub-help-btn');
  if (help && helpBtn) {
    helpBtn.addEventListener('click', () => {
      const open = help.hidden;
      help.hidden = !open;
      helpBtn.setAttribute('aria-expanded', open);
    });
    const close = () => { help.hidden = true; helpBtn.setAttribute('aria-expanded', 'false'); };
    help.querySelector('.hub-help-x')?.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !help.hidden) close(); });
  }

  // 버튼이 차례로 톡톡 튀어나와요 (불이 켜진 뒤 / 이미 켜져 있으면 바로)
  function pop() { hub.classList.add('ready'); }
  if (document.documentElement.classList.contains('lights-seen') || !document.getElementById('lights')) pop();
  else window.addEventListener('lights-on', pop, { once: true });
})();
