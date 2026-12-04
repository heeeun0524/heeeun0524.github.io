/* =========================================================
   편지 페이지 공통 동작
   각 html 맨 아래의 PAGE 설정을 읽어서 카드 목록·쪽 넘김·팝업을 만들어요.
   PAGE = { kind: 'postcard' | 'stamp' | 'envelope' | 'card', data: [...], per: 12, cols: 4, tabs: ['2023', …] }
   ========================================================= */
(() => {
  const P = window.PAGE;
  const $ = (id) => document.getElementById(id);
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fit() {
  /* 세로 화면(폰 세로)이면 1080×1920 무대, 가로면 1920×1080 무대 */
  const portrait = innerWidth / innerHeight < 0.8;
  document.body.classList.toggle('portrait', portrait);
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  const s = Math.min(innerWidth / W, innerHeight / H);
  document.documentElement.style.setProperty('--s', s);
  }
addEventListener('resize', fit); fit();

  const ENV = ['env-pink', 'env-orange', 'env-yellow', 'env-green', 'env-sky', 'env-lilac'];
  const GLOW = { 'env-pink': '#ff8fd0', 'env-orange': '#ff9a5c', 'env-yellow': '#ffd84a', 'env-green': '#7ee85c', 'env-sky': '#6fd0ff', 'env-lilac': '#a99bff' };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  let tab = P.tabs ? P.tabs[0] : null;
  let list = [];
  let page = 0;
  let openIdx = -1;

  const grid = $('grid');
  if (P.kind === 'envelope') grid.classList.add('env');
  if (P.kind === 'card') grid.classList.add('cards');
  grid.style.gridTemplateColumns = `repeat(${P.cols}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${Math.ceil(P.per / P.cols)}, minmax(0, 1fr))`;

  /* ---------- 탭 ---------- */
  if (P.tabs) {
    grid.classList.add('has-tabs');
    const box = $('tabs');
    P.tabs.forEach((t) => {
      const n = P.data.filter((d) => d.y === t).length;
      const b = el('button', 'mtab', `${t === '미확인' ? '날짜 미확인' : t} ${n}`);
      b.setAttribute('role', 'tab');
      b.dataset.t = t;
      b.addEventListener('click', () => { tab = t; build(); });
      box.appendChild(b);
    });
  }

  function build() {
    list = P.tabs ? P.data.filter((d) => d.y === tab) : P.data;
    if (P.tabs) document.querySelectorAll('.mtab').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === tab ? 'true' : 'false'));
    page = 0; render();
  }

  /* ---------- 카드 하나 ---------- */
  function card(d, i) {
    const b = el('button', 'card-btn');
    b.dataset.i = i;
    if (P.kind === 'postcard') {
      const c = el('div', 'pc'); c.append(el('div', 'txt clamp', d.s), el('div', 'from', `From. ${d.n}`)); b.appendChild(c);
    } else if (P.kind === 'stamp') {
      const c = el('div', 'st');
      const meta = el('div', 'meta'); meta.append(el('span', '', d.meta.split(' · ')[0]), el('b', '', `♥ ${d.cnt}`));
      c.append(el('div', 'yr', d.y === '미확인' ? '날짜 미확인' : d.y), el('div', 'txt clamp', d.q), meta);
      b.appendChild(c);
    } else if (P.kind === 'envelope') {
      const env = ENV[i % ENV.length];
      b.style.setProperty('--tint', GLOW[env]);
      const c = el('div', 'ev'); const img = el('img'); img.src = `images/game/${env}.webp`; img.alt = '';
      c.append(img, el('div', 'name', d.n)); b.appendChild(c);
    } else {
      const c = el('div', 'bc'); c.append(el('div', 'txt clamp', d.s), el('div', 'from', `From. ${d.n}`)); b.appendChild(c);
    }
    b.setAttribute('aria-label', `${d.n || (d.q || '').slice(0, 20)} 열기`);
    return b;
  }

  /* ---------- 한 쪽 그리기 ---------- */
  function pages() { return Math.max(1, Math.ceil(list.length / P.per)); }
  function render() {
    grid.innerHTML = '';
    const start = page * P.per;
    list.slice(start, start + P.per).forEach((d, k) => {
      const li = el('li'); li.style.animationDelay = CALM ? '0s' : (k * 0.025) + 's';
      li.appendChild(card(d, start + k)); grid.appendChild(li);
    });
    grid.classList.remove('enter'); void grid.offsetWidth; grid.classList.add('enter');
    $('pg').textContent = `${page + 1} / ${pages()}`;
    $('count').textContent = `${list.length}통의 마음`;
  }
  $('prev').addEventListener('click', () => { page = (page - 1 + pages()) % pages(); render(); });
  $('next').addEventListener('click', () => { page = (page + 1) % pages(); render(); });
  grid.addEventListener('click', (e) => { const b = e.target.closest('.card-btn'); if (b) open(+b.dataset.i); });

  /* ---------- 팝업 ---------- */
  const pop = $('pop'), body = $('pop-body');
  function open(i) {
    if (!list.length) return;
    openIdx = (i + list.length) % list.length;
    const d = list[openIdx];
    body.innerHTML = '';
    pop.classList.remove('flip', 'slide', 'open');
    pop.querySelector('.mpop-box').classList.toggle('wide', P.kind === 'stamp');
    if (P.kind === 'stamp') {
      const w = el('div', 'why');
      const st = el('div', 'st');
      const sc = el('div', 'scroll'); sc.appendChild(el('div', 'txt', d.q));
      st.append(el('div', 'yr', d.y === '미확인' ? '날짜 미확인' : d.y), sc);
      const meta = el('div', 'meta'); meta.append(el('div', '', d.meta), el('b', '', `♥ ${d.cnt}명이 골랐어요`)); st.appendChild(meta);
      const paper = el('div', 'paper');
      paper.appendChild(el('p', 'to', '이 말을 고른 원도어'));
      d.fans.forEach((f) => { const p = el('p', 'fan'); p.append(el('b', '', f.n), el('span', '', f.r || '(이유 없이 그냥 좋아서!)')); paper.appendChild(p); });
      w.append(st, paper); body.appendChild(w);
      pop.classList.add('flip');
    } else {
      const paper = el('div', 'paper');
      paper.append(el('p', 'to', P.to || 'To. 재현'), el('p', 'body', d.s), el('p', 'from', `From. ${d.n}`));
      body.appendChild(paper);
      pop.classList.add(P.kind === 'postcard' ? 'flip' : P.kind === 'envelope' ? 'slide' : 'open');
    }
    pop.hidden = false;
    $('pop-x').focus();
  }
  function close() { pop.hidden = true; openIdx = -1; }
  $('pop-x').addEventListener('click', close);
  pop.addEventListener('click', (e) => { if (e.target === pop) close(); });
  $('pop-prev').addEventListener('click', () => open(openIdx - 1));
  $('pop-next').addEventListener('click', () => open(openIdx + 1));
  $('random').addEventListener('click', () => open(Math.floor(Math.random() * list.length)));

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!pop.hidden) close(); else (window.waveTo ? window.waveTo('index.html#album') : (location.href = 'index.html#album')); }
    if (e.key === 'ArrowRight') (pop.hidden ? $('next') : $('pop-next')).click();
    if (e.key === 'ArrowLeft') (pop.hidden ? $('prev') : $('pop-prev')).click();
  });

  /* ---------- 케이크 (B-DAY! 페이지에만) ---------- */
  const cake = $('cake');
  if (cake) {
    cake.addEventListener('click', () => {
      const out = cake.classList.toggle('out');
      $('cake-hint').textContent = out ? '생일 축하해, 재현아!' : '케이크를 눌러 촛불을 꺼주세요';
      if (out && !CALM) {
        const wrap = $('cake-wrap');
        const colors = ['#ff9ec8', '#fff26a', '#7ee85c', '#6fd0ff', '#a99bff', '#ff9a5c'];
        for (let k = 0; k < 40; k++) {
          const c = el('i', 'confetti');
          c.style.left = (60 + Math.random() * 400) + 'px'; c.style.top = (60 + Math.random() * 80) + 'px';
          c.style.background = colors[k % colors.length];
          c.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
          c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
          c.style.animationDelay = (Math.random() * 0.3) + 's';
          wrap.appendChild(c); setTimeout(() => c.remove(), 2200);
        }
      }
    });
  }

  build();
})();
