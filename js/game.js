/* =========================================================
   JAEHYUN DAY · 메인 + 앨범 화면
   ★ 편지 6통의 글자·연결 페이지는 아래 LETTERS 에서 바꿔요.
     x, y = 1920×1080 시안에서 편지 그림의 왼쪽 위 좌표
   ========================================================= */

const LETTERS = [
  { img: 'env-pink', glow: '#ff8fd0',   x: 654,  y: 230, name: '네가 좋아!',   sub: 'ONEDOOR의 입덕 계기',  href: 'story.html',
    info: '원도어들이 재현이에게 빠진 순간을 모았어요.' },
  { img: 'env-orange', glow: '#ff9a5c', x: 910,  y: 230, name: '넌 내 강아지', sub: '우리에게 재현이란?',    href: 'letters.html',
    info: '"나에게 재현이란?" 한 줄 답장들이에요.' },
  { img: 'env-yellow', glow: '#ffd84a', x: 1167, y: 230, name: 'FROM.재현',    sub: '재현이가 원도어에게',  href: 'quotes.html',
    info: '재현이가 원도어에게 건넨 말, 연도별 어록이에요.' },
  { img: 'env-green', glow: '#7ee85c',  x: 650,  y: 572, name: 'TO.명재현',    sub: '우리가 재현이에게',    href: 'to.html',
    info: '원도어가 재현이에게 보내는 편지예요.' },
  { img: 'env-sky', glow: '#6fd0ff',    x: 906,  y: 572, name: 'B-DAY!',       sub: '태어나줘서 고마워',    href: 'messages.html',
    info: '생일 축하 메시지를 모았어요.' },
  { img: 'env-lilac', glow: '#a99bff',  x: 1162, y: 572, name: '방명록',       sub: '사랑은 넘쳐야 해!',    href: 'guestbook.html',
    info: '다녀간 흔적을 남겨주세요.' },
];

/* "1시간 전" 은 오픈 시각부터 지난 시간으로 계산해요 */
const OPEN_AT = new Date('2026-12-04T12:04:00+09:00');

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 무대 크기 맞추기 ---------- */
function fit() {
  /* 세로 화면(폰 세로)이면 1080×1920 무대, 가로면 1920×1080 무대 */
  const portrait = innerWidth / innerHeight < 0.8;
  document.body.classList.toggle('portrait', portrait);
  const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
  const s = Math.min(innerWidth / W, innerHeight / H);
  document.documentElement.style.setProperty('--s', s);
  /* 아래 분홍 받침의 윗선을 버튼 바로 위에 맞춰요 */
  const stageTop = (innerHeight - H * s) / 2;
  const panelTop = 170 * s;
  const low = document.getElementById('frame-low');
  if (low) low.style.top = Math.max(0, stageTop + (portrait ? 1190 : 705) * s - panelTop) + 'px';
}
addEventListener('resize', fit);
fit();

/* ---------- 버튼 그림 미리 불러오기 (눌렀을 때 깜빡임 방지) ---------- */
['btn-yellow-hover', 'btn-yellow-press', 'btn-pink-hover', 'btn-pink-press', 'btn-green-hover', 'btn-green-press', 'bg-plaid', 'album', 'album-pages']
  .forEach((n) => { const i = new Image(); i.src = `images/game/${n}.webp`; });

/* ---------- 장면 바꾸기 ---------- */
function show(id) {
  const from = document.querySelector('.scene:not([hidden])');
  const to = $(id);
  if (from === to) return;
  const swap = () => {
    if (from) { from.hidden = true; from.classList.remove('leave'); }
    to.hidden = false;
    to.classList.remove('enter'); void to.offsetWidth; to.classList.add('enter');
    document.body.classList.toggle('on-album', id === 'album');
    document.body.classList.toggle('on-manual', id === 'manual');
    document.body.classList.toggle('on-title', id === 'title');
    history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + (id === 'album' ? '#album' : ''));
    const first = to.querySelector('button, a');
    if (first) first.focus({ preventScroll: true });
  };
  if (!from || CALM) return swap();
  if (window.waveGo) return window.waveGo(swap);   /* 물결 전환 (js/wave.js) */
  from.classList.add('leave');
  setTimeout(swap, 260);
}

/* ---------- 메인 ---------- */
$('t-start').addEventListener('click', () => show('album'));
$('t-manual').addEventListener('click', () => show('manual'));
$('m-back').addEventListener('click', () => show('title'));
$('m-close').addEventListener('click', () => show('title'));
$('t-close').addEventListener('click', () => {
  const b = $('t-close');
  b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
  const h = $('t-hint');
  h.textContent = '아직 닫으면 안 돼요! 편지가 기다리고 있어요';
  h.classList.add('show');
  clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('show'), 2200);
});

/* ---------- 앨범 ---------- */
function ago() {
  const m = Math.floor((Date.now() - OPEN_AT.getTime()) / 60000);
  if (m < 1) return '방금 전';
  if (m < 60) return `${m}분 전`;
  if (m < 60 * 24) return `${Math.floor(m / 60)}시간 전`;
  return `${Math.floor(m / 1440)}일 전`;
}

const list = $('a-letters');
LETTERS.forEach((L, i) => {
  const li = document.createElement('li');
  li.style.left = L.x + 'px';
  li.style.top = L.y + 'px';
  li.style.setProperty('--glow', L.glow);
  li.innerHTML =
    `<button class="letter" data-i="${i}" aria-label="${L.name}, ${L.sub}">` +
      `<img src="images/game/${L.img}.webp" alt="">` +
      `<span class="row"><span class="name">${L.name}</span><span class="ago"></span></span>` +
      `<span class="sub">${L.sub}</span>` +
    `</button>` +
    (L.badge ? `<span class="badge" aria-hidden="true">${L.badge}</span>` : '');
  list.appendChild(li);
});
function tickAgo() { list.querySelectorAll('.ago').forEach((s) => { s.textContent = ago(); }); }
tickAgo(); setInterval(tickAgo, 30000);

let picked = -1;
function pick(i) {
  const L = LETTERS[i];
  picked = i;
  list.querySelectorAll('.letter').forEach((b, j) => b.classList.toggle('on', j === i));
  const btn = list.querySelector(`.letter[data-i="${i}"]`);
  btn.classList.remove('on'); void btn.offsetWidth; btn.classList.add('on');

  $('info-title').textContent = L.name;
  $('info-text').textContent = L.info;
  const info = $('a-info');
  info.classList.remove('pop'); void info.offsetWidth; info.classList.add('pop');

  const pv = $('a-preview');
  $('pv-img').src = `images/game/${L.img}.webp`;
  $('pv-title').textContent = L.sub;
  pv.classList.remove('on'); void pv.offsetWidth; pv.classList.add('on');
  $('a-left-note').textContent = '분홍 버튼을 누르면 편지 묶음이 열려요';

  const go = $('a-go');
  go.disabled = false;
  go.querySelector('span').textContent = '편지 열어보기 ▶';
}
list.addEventListener('click', (e) => {
  const b = e.target.closest('.letter');
  if (!b) return;
  const i = +b.dataset.i;
  if (i === picked) return enter(i);   // 같은 편지를 두 번 누르면 바로 들어가요
  pick(i);
});

function enter(i) {
  const L = LETTERS[i];
  if (!L) return;
  if (CALM) { location.href = L.href; return; }
  if (window.waveTo) return window.waveTo(L.href);   /* 물결 전환 */
  const flip = $('a-flip');
  flip.classList.remove('turn'); void flip.offsetWidth; flip.classList.add('turn');
  setTimeout(() => stage.classList.add('fadeout'), 300);
  setTimeout(() => { location.href = L.href; }, 650);
}
$('a-go').addEventListener('click', () => { if (picked >= 0) enter(picked); });
$('a-home').addEventListener('click', () => show('title'));

/* 키보드: Esc = 설명서 닫기 / 앨범에서 메인으로 */
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('manual').hidden || !$('album').hidden) show('title');
});

/* 다른 페이지에서 "앨범으로" 눌러 돌아오면 바로 앨범 */
window.addEventListener('pageshow', () => stage.classList.remove('fadeout'));
if (location.hash === '#album') {
  $('title').hidden = true; $('album').hidden = false;
  document.body.classList.add('on-album'); document.body.classList.remove('on-title');
}

/* 주소창에 index.html 이 보이면 깔끔하게 지워요 (myungment.com/ 으로 보이게) */
if (/index\.html$/.test(location.pathname)) history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.hash);
