/* =========================================================
   입덕 계기 · LP 플레이어
   - 데이터: data/ipduk.js 의 IPDUK (n 닉네임, g 분류, s 글)
   - 재생을 누르면 LP가 돌고 바늘이 내려가며, 글 길이만큼 지나면 다음 곡으로 넘어가요.
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 무대를 화면에 맞추기 (index 와 같은 방식) */
  function fit() {
  /* 세로 화면(폰 세로)이면 1080×1920 무대, 가로면 1920×1080 무대 */
  const portrait = innerWidth / innerHeight < 0.8;
  document.body.classList.toggle('portrait', portrait);
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  const s = Math.min(innerWidth / W, innerHeight / H);
  document.documentElement.style.setProperty('--s', s);
  }
addEventListener('resize', fit); fit();

  const ALL = (typeof IPDUK !== 'undefined' ? IPDUK : []).map((d, i) => ({ ...d, i }));
  const ORDER = ['전체', '엠카 MC', '무대·직캠', '자컨·예능', '노래·목소리', '팬 사랑', '미소·얼굴', '그냥 좋아'];
  let filter = '전체';
  let list = ALL;
  let cur = 0;          // list 안에서의 위치
  let playing = false;
  let t0 = 0, dur = 0, raf = 0, noteTimer = 0;

  const pad = (n) => String(n).padStart(2, '0');
  const secs = (s) => Math.min(30, Math.max(6, Math.round(5 + s.length / 18)));
  const mmss = (n) => `${Math.floor(n / 60)}:${pad(n % 60)}`;
  const first = (s) => s.replace(/\s+/g, ' ').slice(0, 60);

  $('s-count').textContent = `· ${ALL.length} tracks`;

  /* ---------- 분류 버튼 ---------- */
  const chips = $('chips');
  ORDER.forEach((g) => {
    const n = g === '전체' ? ALL.length : ALL.filter((d) => d.g === g).length;
    if (!n) return;
    const b = document.createElement('button');
    b.className = 'chip'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', g === filter ? 'true' : 'false');
    b.textContent = `${g} ${n}`;
    b.addEventListener('click', () => setFilter(g));
    chips.appendChild(b);
  });

  function setFilter(g) {
    filter = g;
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-selected', c.textContent.startsWith(g + ' ') ? 'true' : 'false'));
    list = g === '전체' ? ALL : ALL.filter((d) => d.g === g);
    renderList();
    show(0, true);
  }

  /* ---------- 플레이리스트 ---------- */
  const tracks = $('tracks');
  function renderList() {
    tracks.innerHTML = '';
    const frag = document.createDocumentFragment();
    list.forEach((d, k) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.className = 'track'; b.dataset.k = k;
      const no = document.createElement('span'); no.className = 't-no'; no.textContent = pad(k + 1);
      const dot = document.createElement('span'); dot.className = 't-dot'; dot.textContent = (d.n || '원')[0];
      const nm = document.createElement('span'); nm.className = 't-name'; nm.textContent = d.n;
      const sn = document.createElement('span'); sn.className = 't-snip'; sn.textContent = first(d.s);
      const tm = document.createElement('span'); tm.className = 't-time'; tm.textContent = mmss(secs(d.s));
      b.append(no, dot, nm, sn, tm);
      li.appendChild(b); frag.appendChild(li);
    });
    tracks.appendChild(frag);
    $('list-count').textContent = `${filter} · ${list.length}`;
  }
  tracks.addEventListener('click', (e) => {
    const b = e.target.closest('.track'); if (!b) return;
    show(+b.dataset.k, true); start();
  });

  /* ---------- 지금 재생 중 ---------- */
  function show(k, scroll) {
    if (!list.length) return;
    cur = (k + list.length) % list.length;
    const d = list[cur];
    $('now-no').textContent = `TRACK ${pad(cur + 1)} / ${list.length}`;
    $('now-genre').textContent = d.g;
    $('now-name').textContent = `From. ${d.n}`;
    $('now-story').textContent = d.s;
    const body = $('now-body'); body.scrollTop = 0;
    body.classList.remove('pop'); void body.offsetWidth; body.classList.add('pop');
    tracks.querySelectorAll('.track.on').forEach((b) => b.classList.remove('on'));
    const on = tracks.querySelector(`.track[data-k="${cur}"]`);
    if (on) { on.classList.add('on'); if (scroll) on.scrollIntoView({ block: 'nearest' }); }
    dur = secs(d.s) * 1000; t0 = performance.now();
    $('now-fill').style.width = '0%';
  }

  function tick(now) {
    if (!playing) return;
    const p = Math.min(1, (now - t0) / dur);
    $('now-fill').style.width = (p * 100).toFixed(1) + '%';
    if (p >= 1) show(cur + 1, true);
    raf = requestAnimationFrame(tick);
  }

  function note() {
    const n = document.createElement('span');
    n.className = 'note';
    n.textContent = ['♪', '♫', '♥', '★'][Math.floor(Math.random() * 4)];
    n.style.left = (380 + Math.random() * 160) + 'px';
    n.style.top = (420 + Math.random() * 200) + 'px';
    n.style.setProperty('--dx', (Math.random() * 160 + 40) + 'px');
    n.style.setProperty('--rot', (Math.random() * 40 - 20) + 'deg');
    $('notes').appendChild(n);
    setTimeout(() => n.remove(), 2700);
  }

  function start() {
    if (playing) return;
    playing = true;
    stage.classList.add('playing');
    $('play-t').textContent = '멈춤'; $('play').setAttribute('aria-label', '멈춤');
    t0 = performance.now() - ($('now-fill').style.width ? parseFloat($('now-fill').style.width) / 100 * dur : 0);
    raf = requestAnimationFrame(tick);
    if (!CALM) noteTimer = setInterval(note, 800);
  }
  function stop() {
    playing = false;
    stage.classList.remove('playing');
    $('play-t').textContent = '재생'; $('play').setAttribute('aria-label', '재생');
    cancelAnimationFrame(raf); clearInterval(noteTimer);
  }

  $('play').addEventListener('click', () => (playing ? stop() : start()));
  $('prev').addEventListener('click', () => show(cur - 1, true));
  $('next').addEventListener('click', () => show(cur + 1, true));
  $('shuffle').addEventListener('click', () => { show(Math.floor(Math.random() * list.length), true); start(); });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') (window.waveTo ? window.waveTo('index.html#album') : (location.href = 'index.html#album'));
    if (e.key === 'ArrowRight') show(cur + 1, true);
    if (e.key === 'ArrowLeft') show(cur - 1, true);
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); playing ? stop() : start(); }
  });

  renderList();
  show(0, false);
})();
