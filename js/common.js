/* =========================================================
   모든 페이지 공통 기능  ✦ 컨셉: "사랑은 넘쳐야 해" — 글로우 + 스타버스트
   1) 카운트다운: 12월 4일 0시 전에는 별이 모여 만든 'D-8' 숫자 화면만 보여줘요
   2) 페이지 전환: 별똥별이 옆으로 지나가며 화면이 넘어가요 (+ 줌인 전환 zoomTo)
   3) 상단 메뉴 만들기 (가운데 = 옆집 아이콘, 메뉴 목록은 아래 PAGES 한 곳만 고치면 돼요)
   4) 화면에 들어오면 나타나기   5) 효과음   6) 반짝이는 별 + 가끔 지나가는 별똥별
   7) starBurst(): 누른 자리에서 별이 톡톡 튀어나오는 효과 (어느 페이지에서든 써요)
   8) StarText: 별 알갱이가 모여 글자를 만드는 효과 (카운트다운, 홈 첫 화면)
   ========================================================= */

// ★ 메뉴 목록: 순서대로 상단 메뉴가 만들어져요. [메뉴에 보일 글자, 파일 이름]
const PAGES = [
  ['홈', 'index.html'],
  ['입덕 계기', 'story.html'],
  ['나에게 재현이란', 'letters.html'],
  ['어록', 'quotes.html'],
  ['축하 메시지', 'messages.html'],
  ['방명록', 'guestbook.html'],
  ['크레딧', 'credits.html'],
];
const LEFT_COUNT = 4;              // ★ 가운데 아이콘 왼쪽에 둘 메뉴 개수

// ★ 오픈 시각: 한국 시간 2026년 12월 4일 0시 (+09:00 = 한국 시간)
const OPEN_AT = new Date('2026-12-04T00:00:00+09:00');

// ★ 사이트 전체에서 쓰는 별 색 (따뜻한 노랑·초록이 주인공, 살구·크림은 조연)
const STAR_COLORS = ['#ffe07a', '#fff4d6', '#ffffff', '#cfe3ff', '#9fe3c8', '#7fd6b4', '#a9c8ff', '#ffc38a', '#fff4d6', '#ffe07a'];   // ★ 별 색: 크림·흰색·얼음 파랑·민트 + 따뜻한 노랑·살구

// 움직임 줄이기 설정을 켠 사람인지 (켰으면 큰 움직임을 생략해요)
const CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ★ 미리보기 모드: 주소 끝에 ?preview=1 → 오픈 전에도 사이트가 보여요 (작업용). ?preview=0 → 끄기
const params = new URLSearchParams(location.search);
try {
  if (params.get('preview') === '1') localStorage.setItem('preview', '1');
  if (params.get('preview') === '0') localStorage.removeItem('preview');
} catch (e) {}
function isPreview() {
  try { return localStorage.getItem('preview') === '1'; } catch (e) { return params.get('preview') === '1'; }
}

// 오픈 전이면 <html>에 locked 표시 → CSS가 본문을 숨겨요 (깜빡임 방지를 위해 가장 먼저 실행)
let locked = Date.now() < OPEN_AT.getTime() && !isPreview();
if (params.get('gate') === '1') locked = true;   // ★ 카운트다운만 시험해 보기: 주소 끝에 ?gate=1
if (locked) document.documentElement.classList.add('locked');

// 홈 시작 화면을 이번 방문에서 이미 봤으면 처음부터 숨김 (깜빡임 방지)
try { if (sessionStorage.getItem('introSeen') === '1') document.documentElement.classList.add('intro-seen'); } catch (e) {}
try { if (sessionStorage.getItem('titleSeen') === '1' || location.hash === '#hub') document.documentElement.classList.add('title-seen'); } catch (e) {}
try { if (sessionStorage.getItem('lightsOn') === '1') document.documentElement.classList.add('lights-seen'); } catch (e) {}
// 전환 효과로 들어온 페이지면, 내용이 그려지기 전부터 밤하늘 막으로 덮어두기 (깜빡임 방지)
let arriving = '';
try { arriving = sessionStorage.getItem('warp') || ''; sessionStorage.removeItem('warp'); } catch (e) {}
if (arriving && !CALM) document.documentElement.classList.add('warp-in');

document.addEventListener('DOMContentLoaded', () => {
  buildMenu();
  setupWarp();
  setupPadBar();
  setupSky();
  setupCrayon();
  decorateHeads();
  setupGlitterCursor();
  setupKnit();
  setupKinetic();
  setupChubbyStars();
  setupStars();
  if (locked) showGate();
});

/* =========================================================
   1) 카운트다운: 별이 모여 만든 'D-8' + 유리 시계
   - 큰 숫자는 수백 개의 별 알갱이가 모여서 만든 글자예요 (8번 StarText).
   - 날짜가 바뀌면 별들이 펑 흩어졌다가 새 숫자로 다시 모여요.
   - 아래 유리 시계는 숫자가 바뀔 때마다 아래에서 위로 '스륵' 올라와요 (애플 시계 느낌).
   ========================================================= */
function kstDate(ms) {                    // 한국 시간 기준 '오늘 날짜'
  const d = new Date(ms + 9 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() };
}
function daysLeft(ms) {                   // 생일까지 남은 날 수 (한국 날짜끼리 비교)
  const a = kstDate(ms), b = kstDate(OPEN_AT.getTime());
  return Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / 86400000);
}

function showGate() {
  const gate = document.createElement('div');
  gate.className = 'gate gate-simple';
  // ★ 단순한 카운트다운: 큰 제목 + 숫자 카드 (일 : 시 : 분 : 초) + 아래로 흐르는 글자 띠
  //   글자는 아래 GATE 에서 바꿔요
  const GATE = { top: 'JAEHYUN DAY', title: "UNTIL JAEHYUN'S BIRTHDAY", sub: '2026. 12. 04 · 0시에 문이 열려요', band: 'HAPPY JAEHYUN DAY ✦' };
  const group = (id, name) => `<div class="cdn-group"><div class="cdn-cards"><span class="cdn-card" id="${id}-a">0</span><span class="cdn-card" id="${id}-b">0</span></div><span class="cdn-name">${name}</span></div>`;
  gate.innerHTML = `
    <div class="gate-ui">
      <p class="gate-top">${GATE.top}</p>
      <h1 class="gate-title">${GATE.title}</h1>
      <p class="gate-sub">${GATE.sub}</p>
      <div class="cdn-row" role="timer" id="cdn-row">
        ${group('cd-d', 'DAYS')}<i class="cdn-colon">:</i>${group('cd-h', 'HOURS')}<i class="cdn-colon">:</i>${group('cd-m', 'MINUTES')}<i class="cdn-colon hide-m">:</i><div class="hide-m">${group('cd-s', 'SECONDS')}</div>
      </div>
    </div>
    <div class="gate-band" aria-hidden="true"><div class="gate-band-track">${(GATE.band + '&nbsp;&nbsp;&nbsp;').repeat(16)}</div></div>`;
  document.body.appendChild(gate);

  // 숫자 카드 한 장 바꾸기: 글자만 바꾸고 카드가 살짝 뒤집혀요 (글자가 겹쳐 쌓이지 않아요)
  function setCard(id, ch) {
    const el = gate.querySelector('#' + id);
    if (!el || el.textContent === ch) return;
    el.textContent = ch;
    if (!CALM) el.animate([{ transform: 'rotateX(-80deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  const two = n => String(Math.min(n, 99)).padStart(2, '0');
  function setPair(id, n) { const t = two(n); setCard(id + '-a', t[0]); setCard(id + '-b', t[1]); }

  function tick() {
    const left = OPEN_AT.getTime() - Date.now();
    if (left <= 0 && params.get('gate') !== '1') {          // 0시가 됐다!
      clearInterval(timer);
      starBurst(innerWidth / 2, innerHeight / 2, { count: 60, spread: 1.6 });
      document.documentElement.classList.remove('locked');
      locked = false;
      setTimeout(() => gate.classList.add('done'), 600);   // 카운트다운 화면이 서서히 사라짐
      setTimeout(() => gate.remove(), 2200);
      document.dispatchEvent(new Event('site:open'));
      return;
    }
    const s = Math.max(0, Math.floor(left / 1000));
    setPair('cd-d', Math.floor(s / 86400));
    setPair('cd-h', Math.floor(s % 86400 / 3600));
    setPair('cd-m', Math.floor(s % 3600 / 60));
    setPair('cd-s', s % 60);
    gate.querySelector('#cdn-row').setAttribute('aria-label', `생일까지 ${Math.floor(s / 86400)}일 ${Math.floor(s % 86400 / 3600)}시간 ${Math.floor(s % 3600 / 60)}분`);
  }
  const timer = setInterval(tick, 1000);
  tick();
}

/* =========================================================
   2) 페이지 전환: 별똥별이 옆으로 지나가며 화면이 넘어가요
   - 링크를 누르면: 왼쪽에서 별똥별이 날아오고, 그 꼬리가 밤하늘처럼 화면을 덮어요 → 다음 페이지로
   - 새 페이지에서는: 덮고 있던 꼬리가 오른쪽으로 마저 지나가며 화면이 열려요
   - zoomTo(주소, x, y): 누른 점으로 '빨려 들어가는' 줌인 전환 (케이크 캘린더, 방명록 별)
   ========================================================= */
let warp = null;
const COMET_ANGLE = 32;                                // ★ 별똥별이 떨어지는 각도 (도). 클수록 더 가파르게
const COMET = x => `translate(-50%, -50%) rotate(${COMET_ANGLE}deg) translateX(${x}vmax)`;
const EASE = 'cubic-bezier(.22, 1, .36, 1)';         // ★ 사이트 기본 움직임 곡선 (애플처럼 빠르게 출발해 부드럽게 멈춤)

function setupWarp() {
  warp = document.createElement('div');
  warp.className = 'warp';
  // 별똥별: 왼쪽 위 → 오른쪽 아래로 크게 지나가요. 머리(빛) 뒤로 무지갯빛 꼬리, 그 뒤로 밤하늘이 화면을 덮어요
  warp.innerHTML = '<div class="warp-tail"><i class="comet-tail"></i><i class="comet-head"></i></div>';
  document.body.appendChild(warp);
  const tail = warp.firstChild;

  // 들어올 때: 덮인 채로 시작해서 열기
  if (document.documentElement.classList.contains('warp-in')) {
    document.documentElement.classList.remove('warp-in');
    if (arriving === 'zoom') {                            // 줌인으로 들어왔으면: 빛이 걷히며 페이지가 살짝 커졌다 제자리
      const flash = document.createElement('div');
      flash.className = 'zoom-flash';
      document.body.appendChild(flash);
      flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => flash.remove());
      document.querySelector('main')?.animate([{ transform: 'scale(1.06)', filter: 'blur(10px)' }, { transform: 'none', filter: 'blur(0)' }], { duration: 1000, easing: EASE });
    } else {
      tail.animate([{ transform: COMET(10) }, { transform: COMET(270) }], { duration: 1000, easing: 'cubic-bezier(.5, 0, .25, 1)', fill: 'forwards' });
    }
  }

  // 다른 페이지 링크를 누르면 별똥별 전환 (나중에 JS로 만든 링크도 잡히도록 문서 전체에서 감시)
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || !/\.html(#.*)?$/.test(link.getAttribute('href'))) return;
    if (e.metaKey || e.ctrlKey || link.target === '_blank') return;
    e.preventDefault();
    goToPage(link.href);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) tail.getAnimations().forEach(a => a.cancel()); });
}

// 다른 페이지로 이동하기 (별똥별 전환과 함께). JS 어디서든 goToPage('quotes.html') 처럼 불러요.
function goToPage(href) {
  if (CALM || !warp) { location.href = href; return; }
  try { sessionStorage.setItem('warp', 'comet'); } catch (e) {}
  warp.firstChild.animate([{ transform: COMET(-290) }, { transform: COMET(10) }], { duration: 1300, easing: 'cubic-bezier(.45, .05, .4, 1)', fill: 'forwards' })
    .finished.then(() => { location.href = href; });
}

// 줌인 전환: (x, y) 점으로 빨려 들어가듯 빛이 퍼진 뒤 이동
function zoomTo(href, x, y) {
  if (CALM) { location.href = href; return; }
  try { sessionStorage.setItem('warp', 'zoom'); } catch (e) {}
  const z = document.createElement('div');
  z.className = 'zoomer';
  z.style.setProperty('--x', x + 'px');
  z.style.setProperty('--y', y + 'px');
  document.body.appendChild(z);
  starBurst(x, y, { count: 26, spread: 1.4 });
  z.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)` }],
    { duration: 900, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' }).finished.then(() => { location.href = href; });
  document.querySelector('main')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }], { duration: 900, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
}

/* =========================================================
   3) 상단 메뉴: 왼쪽 메뉴 · 가운데 옆집(집 모양) 아이콘 · 오른쪽 메뉴 + 별 버튼
   ========================================================= */
// ★ 가운데 아이콘: 문이 달린 작은 집 (보이넥스트도어의 '옆집' 컨셉). 창문엔 별 하나
const HOUSE_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 22 24 8l17 14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 20v19a2 2 0 0 0 2 2h22a2 2 0 0 0 2-2V20" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M20 41V30a4 4 0 0 1 8 0v11" fill="#ffd76a" stroke="currentColor" stroke-width="2.6"/><path d="M33 13.5V9h3v7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><circle cx="26" cy="35" r="1.2" fill="currentColor"/></svg>`;

function buildMenu() {
  const nav = document.querySelector('.nav');
  const left = nav && nav.querySelector('.links');
  if (!left) return;
  const logo = nav.querySelector('.logo');
  if (logo) { logo.innerHTML = HOUSE_SVG; logo.setAttribute('aria-label', '홈으로'); }
  left.classList.add('left');
  const right = document.createElement('nav');
  right.className = 'links right';
  right.setAttribute('aria-label', '메뉴 2');
  nav.prepend(left);
  nav.appendChild(right);
  const here = location.pathname.split('/').pop() || 'index.html';
  left.innerHTML = '';
  PAGES.forEach(([label, href], i) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href === here) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
    (i < LEFT_COUNT ? left : right).appendChild(a);
  });
  // 휴대폰: 메뉴 버튼을 누르면 화면 전체에 메뉴가 펼쳐져요
  const burger = document.createElement('button');
  burger.className = 'nav-burger'; burger.type = 'button';
  burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', '메뉴 열기');
  burger.innerHTML = '<i></i><i></i>';
  nav.appendChild(burger);
  const sheet = document.createElement('div');
  sheet.className = 'nav-sheet';
  sheet.innerHTML = PAGES.map(([label, href]) => `<a href="${href}"${href === here ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
  document.body.appendChild(sheet);
  burger.addEventListener('click', () => {
    const open = !document.documentElement.classList.contains('menu-open');
    document.documentElement.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  // 스크롤을 내리면 메뉴 뒤에 어두운 그림자가 생겨 글자가 잘 보여요
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* =========================================================
   3-2) 게임처럼 '메뉴로' 돌아가기 (홈이 아닌 모든 방)
   - 왼쪽 아래 '메뉴로' 버튼 또는 Esc 키 → 홈 첫 화면(게임 메뉴)으로 돌아가요.
   - 창(편지·상세)이 열려 있거나 글을 쓰는 중이면 Esc 는 그 창만 닫아요.
   ★ 버튼 글자는 아래 PADBAR 에서 바꿔요
   ========================================================= */
const PADBAR = { back: '앨범으로', home: 'index.html#album' };
function setupPadBar() {
  const here = location.pathname.split('/').pop() || 'index.html';
  if (here === 'index.html' || document.getElementById('hub')) return;
  const room = (PAGES.find(p => p[1] === here) || [])[0] || '';
  if (room) try { localStorage.setItem('lastRoom', here); } catch (e) {}   // 시작 화면 '이어서 하기'가 여기로 데려와요
  const bar = document.createElement('div');
  bar.className = 'padbar';
  bar.innerHTML = `<a class="padbar-back" href="${PADBAR.home}"><kbd>Esc</kbd><span>◀ ${PADBAR.back}</span></a>` + (room ? `<span class="padbar-room">${room}</span>` : '');
  document.body.appendChild(bar);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]') || document.documentElement.classList.contains('menu-open') || document.documentElement.classList.contains('locked')) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    if (document.documentElement.classList.contains('reading') || document.querySelector('.split')) return;   // 어록 책·답 창이 열려 있으면 그것부터 닫혀요
    goToPage(PADBAR.home);
  });
}

/* =========================================================
   4) 화면에 들어오면 나타나기: reveal(요소, 순서) → 보이는 순간 class="in"
   ========================================================= */
const revealWatcher = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealWatcher.unobserve(entry.target);
      });
    }, { threshold: 0.12 })
  : null;
function reveal(el, order = 0) {
  el.classList.add('reveal');
  el.style.setProperty('--order', order % 8);
  if (revealWatcher) revealWatcher.observe(el); else el.classList.add('in');
}

/* =========================================================
   5) 효과음: playSound('sounds/pop.wav', 볼륨)  (사용자가 클릭한 뒤에만 소리가 나요)
   ========================================================= */
const SOUND_ON = true;          // ★ 효과음 켜기/끄기
const SOUND_VOLUME = 0.5;       // ★ 기본 볼륨 (0 ~ 1)
const soundCache = {};
function soundOn() { try { return localStorage.getItem('sound') !== 'off'; } catch (e) { return true; } }   // 시작 화면 '설정'에서 끈 사람은 꺼둬요
function playSound(src, volume = SOUND_VOLUME) {
  if (!SOUND_ON || !soundOn()) return;
  if (!soundCache[src]) soundCache[src] = new Audio(src);
  const a = soundCache[src].cloneNode();
  a.volume = volume;
  a.play().catch(() => {});
}

/* =========================================================
   6) 반짝이는 별 + 가끔 지나가는 별똥별 (모든 페이지, 메뉴의 ✦ 버튼으로 켜고 끄기)
   - 화면 전체를 덮는 투명한 그림판(canvas)에 별을 그려요. 클릭은 그대로 아래로 통과해요.
   - 별은 컨페티처럼 천천히 흩날리며 반짝여요. 눈에 거슬리지 않게 개수와 밝기를 낮춰뒀어요.
   - 별똥별은 SHOOT 초 범위 안에서 '무작위로' 한 번씩 지나가요.
   ★ 아래 값을 바꿔서 여러 가지로 변형할 수 있어요
   ========================================================= */
/* =========================================================
   5-1) 크레용 글씨: data-crayon 이 붙은 글자를 한 글자씩 다른 색 + 살짝 비뚤게 + 크레용 질감
   예) <h2 class="crayon-title" data-crayon>오늘의 다이어리</h2>
   ========================================================= */
const CRAYON_COLORS = ['#ffe07a', '#7fd6b4', '#a9c8ff', '#cfe3ff', '#ffc38a', '#9fe3c8'];   // ★ 크레용 색 (어두운 바탕용)
const CRAYON_DEEP = ['#3e7be0', '#4fa83a', '#eea01a', '#8065d8', '#1f9e98', '#e07c22'];     // ★ 크레용 색 (흰 종이용: data-crayon="deep")
function setupCrayon() {
  // 크레용 질감 필터 (글자 가장자리를 울퉁불퉁 + 군데군데 비어 보이게) — 페이지에 한 번만 넣어요
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <filter id="crayon" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" result="wob"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.6" result="holes"/>
      <feComposite in="wob" in2="holes" operator="in"/>
    </filter></svg>`);
  document.querySelectorAll('[data-crayon]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    let k = 0;
    const pal = el.dataset.crayon === 'deep' ? CRAYON_DEEP : CRAYON_COLORS;
    el.innerHTML = [...text].map(ch => {
      if (ch === ' ') return '<span class="cr-sp"> </span>';
      const c = pal[k % pal.length], r = ((k * 37) % 11 - 5) * 1.1, y = ((k * 53) % 7 - 3);
      k++;
      return `<span aria-hidden="true" style="color:${c};transform:translateY(${y}px) rotate(${r}deg)">${ch}</span>`;
    }).join('');
  });
}

/* =========================================================
   5-3) 장식: 오팔(무지갯빛) 별 + 형광 낙서(삐죽 터지는 선, 지그재그 타원)
   큰 제목 주위에 자동으로 몇 개씩 흩뿌려요. 위치·개수는 아래 DECO 에서 바꿔요.
   ========================================================= */
const DECO = {
  heads: '.page-head, .recap-head, .gb-title, .post-head, .love, .advent-side',   // ★ 장식을 붙일 곳
  opal: 0,          // ★ 오팔 별 개수 (곳마다). 0 = 없음 (지금은 깔끔하게 꺼 두었어요)
  scribble: 0,      // ★ 형광 낙서 터짐 개수. 0 = 없음
  neon: ['#c8ff5a', '#ffe94d', '#5fe3ff'],                                      // ★ 형광 낙서 색 (연두·노랑·하늘)
};
function opalStarSVG(seed) {
  let x = seed; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const n = r() < 0.5 ? 4 : 5, pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = i * Math.PI / n - Math.PI / 2 + (r() - 0.5) * 0.25;
    const rr = i % 2 ? (n === 4 ? 0.16 : 0.34) + r() * 0.08 : 0.75 + r() * 0.25;
    pts.push((50 + Math.cos(a) * rr * 48).toFixed(1) + ',' + (50 + Math.sin(a) * rr * 48).toFixed(1));
  }
  const id = 'op' + seed;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff4c2"/><stop offset=".3" stop-color="#c9f0ff"/><stop offset=".55" stop-color="#d9c8ff"/><stop offset=".8" stop-color="#d8ffc0"/><stop offset="1" stop-color="#fff4c2"/></linearGradient></defs>
    <polygon points="${pts.join(' ')}" fill="url(#${id})"/></svg>`;
}
function scribbleSVG(seed, color) {           // 형광펜으로 쓱쓱 그은 듯한 터짐
  let x = seed; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const count = 11 + Math.floor(r() * 6);
  const lines = Array.from({ length: count }, (_, i) => {
    const a = i / count * 6.283 + r() * 0.4, l = 26 + r() * 22, s0 = 4 + r() * 6;
    return `M${(50 + Math.cos(a) * s0).toFixed(1)} ${(50 + Math.sin(a) * s0).toFixed(1)}L${(50 + Math.cos(a) * l).toFixed(1)} ${(50 + Math.sin(a) * l).toFixed(1)}`;
  }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${lines}" stroke="${color}" stroke-width="3.4" stroke-linecap="round" fill="none" filter="url(#crayon)"/></svg>`;
}
function zigzagSVG(color) {                   // 삐죽삐죽 지그재그 타원 (숫자나 제목 둘레)
  const pts = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 6.283, rr = i % 2 ? 0.86 : 1; return (100 + Math.cos(a) * 96 * rr).toFixed(1) + ' ' + (30 + Math.sin(a) * 26 * rr).toFixed(1); });
  return `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.join('L')}Z" stroke="${color}" stroke-width="2.2" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function decorateHeads() {
  if (document.body.dataset.deco === 'off') return;
  document.querySelectorAll(DECO.heads).forEach((el, h) => {
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const spots = [[-8, 6], [102, 18], [4, 88], [96, 92], [48, -10]];
    for (let i = 0; i < DECO.opal; i++) {
      const d = document.createElement('span');
      const [x, y] = spots[(i + h) % spots.length], size = 34 + ((i * 29 + h * 13) % 40);
      d.className = 'deco-opal';
      d.style.cssText = `left:${x}%;top:${y}%;width:${size}px;--r:${(i * 47 + h * 23) % 60 - 30}deg;--d:${(i % 3) * -2}s`;
      d.innerHTML = opalStarSVG(7 + i * 31 + h * 101);
      el.appendChild(d);
    }
    for (let i = 0; i < DECO.scribble; i++) {
      const d = document.createElement('span');
      d.className = 'deco-scribble';
      d.style.cssText = `left:${h % 2 ? 88 : 2}%;top:${h % 2 ? 4 : 60}%;width:${70 + (h * 17) % 40}px`;
      d.innerHTML = scribbleSVG(3 + h * 57 + i, DECO.neon[(h + i) % DECO.neon.length]);
      el.appendChild(d);
    }
  });
}

/* =========================================================
   5-4) 반짝이 커서: 마우스를 움직이면 작은 무지갯빛 별가루가 꼬리처럼 흩날려요 (PC만)
   ★ 끄려면 GLITTER.on 을 false 로
   ========================================================= */
const GLITTER = { on: true, every: 2, colors: ['#fff6d8', '#ffe07a', '#9fe3c8', '#cfe3ff', '#ffffff', '#ffc38a'] };
function setupGlitterCursor() {
  if (!GLITTER.on || CALM || !matchMedia('(pointer: fine)').matches) return;
  let n = 0;
  addEventListener('pointermove', e => {
    if (++n % GLITTER.every) return;
    const g = document.createElement('i');
    const size = 4 + Math.random() * 8, c = GLITTER.colors[Math.floor(Math.random() * GLITTER.colors.length)];
    g.className = 'glitter';
    g.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px;background:${c};color:${c}`;
    document.body.appendChild(g);
    const dx = (Math.random() - 0.5) * 40, dy = 20 + Math.random() * 40;
    g.animate([{ transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 },
               { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0) rotate(180deg)`, opacity: 0 }],
      { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.then(() => g.remove());
  }, { passive: true });
}

/* =========================================================
   5-5) 키네틱 타이포그래피: 큰 제목을 글자 단위로 쪼개서
   ① 화면에 들어오면 글자가 통통 튀어 올라오고(차례대로) ② 마우스를 올리면 물결처럼 출렁이고
   ③ <em> (기울인 단어) 글자는 계속 살랑살랑 떠다녀요.
   ★ 적용할 제목: KINETIC.targets / 끄고 싶은 제목엔 data-kinetic="off"
   ========================================================= */
const KINETIC = { targets: '.page-head h1, .love-title, .advent-side h2, .post-head h1, .gb-big, .lp-title, .recap-head h1, .gb-detail-head h2, .lights-title, .gate-top', step: 38 };
function setupKinetic() {
  document.querySelectorAll(KINETIC.targets).forEach(el => {
    if (el.dataset.kinetic === 'off' || el.querySelector('img, svg') || el.dataset.crayon !== undefined) return;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let k = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'kw';      // 단어 묶음
          [...word].forEach(ch => {
            const sp = document.createElement('span');
            sp.className = 'kc'; sp.textContent = ch; sp.setAttribute('aria-hidden', 'true');
            sp.style.setProperty('--i', k++);
            w.appendChild(sp);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
    el.classList.add('kinetic');
    el.style.setProperty('--step', KINETIC.step + 'ms');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('k-in'); io.disconnect(); } }), { threshold: 0.2 });
    io.observe(el);
    // 마우스를 올리면 글자가 물결처럼 (가까운 글자부터)
    el.addEventListener('pointerenter', () => {
      if (CALM) return;
      el.querySelectorAll('.kc').forEach((c, i) => c.animate(
        [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(-0.18em) rotate(${i % 2 ? 6 : -6}deg)` }, { transform: 'translateY(0) rotate(0)' }],
        { duration: 600, delay: i * 25, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
    });
  });
}

/* =========================================================
   5-6) 통통한 노란 별: 화면 가장자리에 큼직한 별 몇 개가 둥실둥실 (그림책 느낌)
   ★ 개수·크기: CHUBBY
   ========================================================= */
const CHUBBY = { count: 6, size: [26, 64], color: '#ffe48a' };
function setupChubbyStars() {
  if (document.body.dataset.chubby === 'off') return;
  const layer = document.createElement('div');
  layer.className = 'chubby-layer'; layer.setAttribute('aria-hidden', 'true');
  const spots = [[6, 18], [90, 12], [14, 50], [86, 44], [32, 8], [64, 58], [48, 30], [96, 34]];   // ★ [가로 %, 세로 %] — 수평선(70%) 위에만
  for (let i = 0; i < CHUBBY.count; i++) {
    const [x, y] = spots[i % spots.length], s = CHUBBY.size[0] + ((i * 37) % (CHUBBY.size[1] - CHUBBY.size[0]));
    const d = document.createElement('i');
    d.className = 'chubby';
    d.style.cssText = `left:${x}%;top:${y}%;width:${s}px;--r:${(i * 41) % 50 - 25}deg;--d:${-(i * 1.3)}s;--t:${5 + (i % 3) * 1.5}s`;
    d.innerHTML = `<svg viewBox="0 0 100 100"><path d="M50 6 C55 6 58 30 62 34 C66 38 92 36 94 41 C96 46 75 60 73 66 C71 72 80 94 75 97 C70 100 55 84 50 84 C45 84 30 100 25 97 C20 94 29 72 27 66 C25 60 4 46 6 41 C8 36 34 38 38 34 C42 30 45 6 50 6Z" fill="${CHUBBY.color}"/><ellipse cx="40" cy="38" rx="7" ry="4" fill="#fff8d6" transform="rotate(-30 40 38)"/></svg>`;
    layer.appendChild(d);
    // 바다에 비친 통통한 별: 수평선 아래에 거꾸로, 흐리게, 물결에 흔들려요
    const hzP = (innerWidth < 760 ? SEA.horizonMobile : SEA.horizon) * 100;
    const ry = hzP + (hzP - y) * REFLECT.squash;
    if (ry < 100) {
      const r = document.createElement('span');
      r.className = 'chubby-refl';
      r.style.cssText = `left:${x}%;top:${ry}%;width:${s}px`;
      r.appendChild(d.cloneNode(true));
      layer.appendChild(r);
    }
  }
  document.body.appendChild(layer);
}

/* =========================================================
   5-2) 하늘 그림 setupSky(): 깊은 밤 + 성운(뿌연 빛구름) + 비스듬한 은하수 띠 + 아주 작은 별 수천 개
   한 번만 그리고 멈춰 있어요 (움직이지 않아서 가볍고 눈이 편해요). 창 크기가 바뀌면 다시 그려요.
   ========================================================= */
const SKY = {
  nebula: [                       // ★ 성운: [가로 위치(0~1), 세로 위치, 크기(화면 대비), 색, 진하기]
    [0.18, 0.22, 0.55, '40,80,170', 0.5],      // 코발트 구름 (왼쪽 위)
    [0.82, 0.55, 0.55, '60,150,170', 0.35],    // 청록 구름 (오른쪽, 수평선 근처)
    [0.50, 0.50, 0.30, '255,206,120', 0.10],   // 은하수 한가운데의 따뜻한 빛 (재현이의 따뜻함)
  ],
  band: -24,                      // ★ 은하수 띠 기울기 (도)
  dust: 2600,                     // ★ 은하수 띠 안의 아주 작은 별 개수 (PC 기준, 휴대폰은 절반)
  sparkle: 140,                   // ★ 또렷한 작은 별 개수
  clouds: [],                     // 구름은 일러스트로 그려 넣을 예정이라 비워뒀어요. 예전 값: [[0.96,220,'40,64,160','92,124,215',0.5], …]
};

/* ---------- 밤바다 ----------
   화면 아래쪽은 바다예요. 바다에는 위쪽 하늘이 거꾸로 비치고, 물결 때문에 가로로 일렁여요.
   하늘에 떠 있는 큰 별(스타버스트) 아래로는 반짝이는 '별빛 길'이 바다 위에 생겨요. */

/* ---------- 니트 도트 (뜨개질 무늬) ----------
   그림 파일 없이 코드로 뜨개질 코(V 모양)를 한 땀씩 그려요.
   HTML 에 <div class="knit-band" data-knit="motif"></div> 처럼 쓰면 그 자리에 띠가 생겨요.
     data-knit="motif" : 눈송이 · 하트 · 닥스훈트 무늬 띠
     data-knit="text"  : data-text 에 적은 영어 대문자·숫자를 뜨개질 글자로 (예: data-text="HAPPY JAEHYUN DAY")
   무늬를 바꾸려면 아래 KNIT.motifs 의 '#' 그림을 고치면 돼요. ('#' = 뜨개질한 코, '.' = 빈칸) */
const KNIT = {
  stitch: 7,                       // ★ 코 하나 크기(px). 크면 굵직, 작으면 촘촘
  bg: '#1a46aa',                   // ★ 바탕 실 색 (코발트)
  fg: '#f4efe1',                   // ★ 무늬 실 색 (크림)
  warm: '#ef5a4c',                 // ★ 하트 색 (따뜻한 포인트)
  dog: '#ffb867',                  // ★ 닥스훈트 색 (따뜻한 포인트)
  green: '#7fd6b4',                // ★ 지그재그 색 (쿨톤 초록)
  motifs: {
    snow: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'],
    heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    dog: ['..###.............', '.#####..........#.', '######.........#..', '..##############..', '..##############..', '..##############..', '..##.........##...', '..##.........##...'],
  },
  order: ['snow', 'heart', 'dog', 'heart'],   // ★ 무늬 순서 (반복돼요)
  font: {
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
    N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'], U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'], Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
    0: ['.###.', '#..##', '#.#.#', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    '.': ['.', '.', '.', '.', '.', '.', '#'], ' ': ['...', '...', '...', '...', '...', '...', '...'],
  },
};

function setupKnit() {
  document.querySelectorAll('.knit-band[data-knit]').forEach(el => {
    const kind = el.dataset.knit, rows = [], put = (grid, y, x, pic, color) =>
      pic.forEach((line, r) => [...line].forEach((ch, c) => { if (ch === '#') grid[y + r][x + c] = color; }));
    let W, H, grid;
    const zig = ['#...', '.#.#', '..#.'];   // 지그재그 3줄 (4칸마다 반복)
    if (kind === 'text') {
      const text = (el.dataset.text || 'HAPPY JAEHYUN DAY').toUpperCase();
      const glyphs = [...text].map(ch => KNIT.font[ch] || KNIT.font[' ']);
      const heart = KNIT.motifs.heart;
      W = glyphs.reduce((w, g) => w + g[0].length + 1, 0) + 4 + heart[0].length + 4;
      W = Math.ceil(W / 4) * 4;              // 지그재그가 이어지게 4의 배수로
      H = 3 + 2 + 7 + 2 + 3;
      grid = Array.from({ length: H }, () => Array(W).fill(null));
      let x = 2; glyphs.forEach(g => { put(grid, 5, x, g, KNIT.fg); x += g[0].length + 1; });
      put(grid, 5, x + 2, heart, KNIT.warm);
    } else {
      const items = KNIT.order.map(k => KNIT.motifs[k]);
      W = items.reduce((w, m) => w + m[0].length + 4, 0); W = Math.ceil(W / 4) * 4;
      H = 3 + 1 + 1 + 1 + 9 + 1 + 1 + 1 + 3;
      grid = Array.from({ length: H }, () => Array(W).fill(null));
      let x = 2;
      KNIT.order.forEach(k => {
        const m = KNIT.motifs[k], color = k === 'heart' ? KNIT.warm : k === 'dog' ? KNIT.dog : KNIT.fg;
        put(grid, 6 + Math.floor((9 - m.length) / 2), x, m, color); x += m[0].length + 4;
      });
      for (let c = 0; c < W; c += 4) { grid[4][c] = KNIT.fg; grid[H - 5][c + 2] = KNIT.fg; }   // 점선 두 줄
    }
    for (let c = 0; c < W; c++) zig.forEach((line, r) => {   // 위아래 지그재그
      if (line[c % 4] === '#') { grid[r][c] = KNIT.green; grid[H - 1 - r][c] = KNIT.green; }
    });
    // 그리기: 코 하나 = V 모양 (기울어진 타원 두 개)
    const s = KNIT.stitch, dpr = 2, cv = document.createElement('canvas');
    cv.width = W * s * dpr; cv.height = H * s * dpr;
    const x2 = cv.getContext('2d'); x2.scale(dpr, dpr);
    x2.fillStyle = KNIT.bg; x2.fillRect(0, 0, W * s, H * s);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const cx = c * s + s / 2, cy = r * s + s / 2, color = grid[r][c];
      x2.fillStyle = color || 'rgba(255,255,255,0.07)';     // 빈칸도 아주 옅게 그려서 뜨개 질감
      [-1, 1].forEach(side => {
        x2.save(); x2.translate(cx + side * s * 0.2, cy); x2.rotate(side * -0.5);
        x2.beginPath(); x2.ellipse(0, 0, s * 0.2, s * 0.44, 0, 0, Math.PI * 2); x2.fill(); x2.restore();
      });
    }
    el.style.backgroundImage = `url(${cv.toDataURL()})`;
    el.style.backgroundSize = `${W * s}px ${H * s}px`;
    el.style.setProperty('--knit-h', H * s + 'px');
    el.style.setProperty('--knit-w', W * s + 'px');
  });
}

const SEA = {
  horizon: 0.7,                   // ★ 수평선 높이 (화면 위에서부터 0~1). 0.7 = 위에서 70% 지점
  horizonMobile: 0.76,            // ★ 휴대폰에서의 수평선 높이
  top: '#17607a',                 // ★ 수평선 쪽 바다색: 쿨톤 청록 (예전 밤바다: '#0b1858')
  bottom: '#062236',              // ★ 화면 맨 아래 바다색: 깊은 청록 남색
  reflect: 0.42,                  // ★ 하늘이 비치는 진하기 (0 = 안 비침, 1 = 거울)
  wave: 1,                        // ★ 일렁임 세기 (0 = 잔잔, 2 = 출렁)
  speed: 1,                       // ★ 일렁이는 속도
  bigStar: [0.74, 0.2, 34],       // ★ 큰 스타버스트 별: [가로 위치, 세로 위치(하늘 안), 크기 px]. 이 별 아래로 별빛 길이 생겨요
  bigStarMobile: [0.84, 0.4, 34], // ★ 휴대폰에서의 큰 별 위치 (제목과 겹치지 않게)
  glints: 110,                    // ★ 바다 위 반짝이 개수 (휴대폰은 절반)
};
let SEA_Y = 0;                    // 지금 화면에서 수평선의 y 위치 (px). 다른 효과들이 이 값을 써요
function seaHorizon() { return innerHeight * (innerWidth < 760 ? SEA.horizonMobile : SEA.horizon); }

function setupSky() {
  const c = document.createElement('canvas');
  c.className = 'sky'; c.setAttribute('aria-hidden', 'true');
  const sea = document.createElement('canvas');          // 바다(움직이는 반사)는 따로 그려요
  sea.className = 'sea'; sea.setAttribute('aria-hidden', 'true');
  document.body.prepend(sea); document.body.prepend(c);
  const ctx = c.getContext('2d'), sctx = sea.getContext('2d');
  let buf = document.createElement('canvas'), pathSpr = document.createElement('canvas'), W = 0, H = 0, hz = 0, dpr = 1, glints = [];

  function paintSky() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; hz = Math.round(seaHorizon()); SEA_Y = hz;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // 매번 같은 하늘
    const g = ctx.createLinearGradient(0, 0, W * 0.2, hz);
    g.addColorStop(0, '#0a1f5e'); g.addColorStop(0.6, '#163c98'); g.addColorStop(1, '#3a6cc6');   // ★ 하늘색: 위는 짙은 코발트, 수평선 쪽은 맑은 겨울 파랑 (예전 밤하늘: '#040828','#0a165c','#1a3aa0')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hz); ctx.clip();      // 하늘 그림은 수평선 위에만
    ctx.globalCompositeOperation = 'lighter';
    const M = Math.max(W, H);
    SKY.nebula.forEach(([x, y, r, col, a]) => {          // 성운: 여러 개의 흐린 원을 겹쳐 구름처럼
      for (let k = 0; k < 7; k++) {
        const cx = (x + (rnd() - 0.5) * 0.18) * W, cy = (y + (rnd() - 0.5) * 0.18) * hz, rr = r * M * (0.45 + rnd() * 0.55);
        const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        rg.addColorStop(0, `rgba(${col},${a * 0.28})`); rg.addColorStop(0.5, `rgba(${col},${a * 0.1})`); rg.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = rg; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      }
    });
    // 은하수 띠: 가운데로 갈수록 빽빽한 먼지 별
    ctx.save(); ctx.translate(W / 2, hz * 0.55); ctx.rotate(SKY.band * Math.PI / 180);
    const n = W < 640 ? SKY.dust / 2 : SKY.dust;
    for (let i = 0; i < n; i++) {
      const along = (rnd() - 0.5) * M * 1.5;
      const across = (rnd() + rnd() + rnd() - 1.5) * M * 0.12;      // 가운데 몰림 (종 모양)
      const a = 0.12 + rnd() * 0.5 * Math.max(0, 1 - Math.abs(across) / (M * 0.2));
      ctx.fillStyle = rnd() < 0.15 ? `rgba(255,226,170,${a})` : `rgba(200,214,255,${a})`;
      ctx.fillRect(along, across, rnd() < 0.9 ? 0.8 : 1.4, rnd() < 0.9 ? 0.8 : 1.4);
    }
    const RB = ['255,140,200', '255,210,120', '190,255,150', '120,220,255', '170,140,255'];   // 프리즘 글리터
    for (let i = 0; i < n * 0.5; i++) {
      const along = (rnd() - 0.5) * M * 1.5, side = rnd() < 0.5 ? -1 : 1;
      const across = side * (M * 0.06 + Math.abs(rnd() + rnd() - 1) * M * 0.07);
      const band5 = Math.min(4, Math.floor((Math.abs(across) / (M * 0.13)) * 5));
      ctx.fillStyle = `rgba(${RB[side < 0 ? band5 : 4 - band5]},${0.15 + rnd() * 0.45})`;
      const z = rnd() < 0.93 ? 0.9 : 1.8; ctx.fillRect(along, across, z, z);
    }
    const band = ctx.createLinearGradient(0, -M * 0.16, 0, M * 0.16);
    band.addColorStop(0, 'rgba(120,140,255,0)'); band.addColorStop(0.5, 'rgba(150,160,255,0.1)'); band.addColorStop(1, 'rgba(120,140,255,0)');
    ctx.fillStyle = band; ctx.fillRect(-M, -M * 0.16, M * 2, M * 0.32);
    ctx.restore();
    for (let i = 0; i < SKY.sparkle; i++) {               // 또렷한 작은 별
      const x = rnd() * W, y = rnd() * hz, r = 0.4 + rnd() * rnd() * 1.6;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      halo.addColorStop(0, `rgba(255,248,230,${0.5 + rnd() * 0.4})`); halo.addColorStop(0.25, 'rgba(255,240,210,0.15)'); halo.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = halo; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    }
    // 큰 스타버스트 별 (반 고흐 「론강의 별이 빛나는 밤」처럼 빛이 터지는 별)
    const [bx, by, bs] = W < 760 ? SEA.bigStarMobile : SEA.bigStar, X = bx * W, Y = by * hz, S = W < 760 ? bs * 0.7 : bs;
    const glow = ctx.createRadialGradient(X, Y, 0, X, Y, S * 4);
    glow.addColorStop(0, 'rgba(255,240,190,0.55)'); glow.addColorStop(0.3, 'rgba(255,224,122,0.16)'); glow.addColorStop(1, 'rgba(255,224,122,0)');
    ctx.fillStyle = glow; ctx.fillRect(X - S * 4, Y - S * 4, S * 8, S * 8);
    for (let k = 0; k < 8; k++) {                        // 8갈래 빛줄기 (길고 짧게 번갈아)
      const a = k * Math.PI / 4, L = S * (k % 2 ? 1.3 : 2.6);
      const lg = ctx.createLinearGradient(X, Y, X + Math.cos(a) * L, Y + Math.sin(a) * L);
      lg.addColorStop(0, 'rgba(255,248,220,0.95)'); lg.addColorStop(1, 'rgba(255,224,122,0)');
      ctx.strokeStyle = lg; ctx.lineWidth = k % 2 ? 1.2 : 2; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    drawStarShape(ctx, X, Y, S * 0.42, 'spark', '#fff8e0', 1, 0);
    ctx.restore();
    // 수평선 쪽 하늘이 살짝 밝게 (바다에 빛이 번지는 느낌)
    const hg = ctx.createLinearGradient(0, hz - H * 0.12, 0, hz);
    hg.addColorStop(0, 'rgba(200,225,255,0)'); hg.addColorStop(1, 'rgba(220,235,255,0.16)');
    ctx.fillStyle = hg; ctx.fillRect(0, hz - H * 0.12, W, H * 0.12);
    // 바다 바탕
    const sg = ctx.createLinearGradient(0, hz, 0, H);
    sg.addColorStop(0, SEA.top); sg.addColorStop(1, SEA.bottom);
    ctx.fillStyle = sg; ctx.fillRect(0, hz, W, H - hz);
    // 하늘 그림을 복사해 둬요 (바다에 거꾸로 비출 재료)
    buf.width = W * dpr; buf.height = hz * dpr;
    buf.getContext('2d').drawImage(c, 0, 0, W * dpr, hz * dpr, 0, 0, W * dpr, hz * dpr);
    // 바다 캔버스 크기
    sea.style.top = hz + 'px'; sea.style.height = (H - hz) + 'px';
    sea.width = W * dpr; sea.height = (H - hz) * dpr; sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 바다 위 반짝이 (별빛 길 근처에 많이, 나머지는 드문드문)
    const gN = W < 760 ? SEA.glints / 2 : SEA.glints;
    glints = Array.from({ length: gN }, (_, i) => {
      const onPath = i < gN * 0.6, d = Math.pow(Math.random(), 0.8);         // d = 수평선에서 얼마나 가까운지 (0 = 수평선)
      return { x: onPath ? X + (Math.random() - 0.5) * (14 + d * W * 0.16) : Math.random() * W,
        d, w: 3 + d * 18 * Math.random(), ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, warm: onPath || Math.random() < 0.3 };
    });
    // 별빛 길 그림 (한 번만 만들어 둬요): 수평선 쪽은 가늘고, 아래로 갈수록 넓게 퍼지는 흐린 빛
    const sh = H - hz, pw = Math.max(80, sh * 0.5);
    pathSpr.width = pw; pathSpr.height = sh;
    const pc = pathSpr.getContext('2d'); pc.filter = 'blur(10px)';
    const vg = pc.createLinearGradient(0, 0, 0, sh);
    vg.addColorStop(0, 'rgba(255,226,150,0.5)'); vg.addColorStop(0.5, 'rgba(255,214,140,0.2)'); vg.addColorStop(1, 'rgba(255,214,140,0)');
    pc.fillStyle = vg; pc.beginPath(); pc.moveTo(pw / 2 - 4, 0); pc.lineTo(pw / 2 + 4, 0); pc.lineTo(pw / 2 + pw * 0.3, sh); pc.lineTo(pw / 2 - pw * 0.3, sh); pc.closePath(); pc.fill();
    seaFrame(0);
  }

  // 바다 그리기: 하늘을 가로 띠로 잘라 거꾸로 붙이면서, 띠마다 옆으로 조금씩 밀어요 → 물결에 일렁이는 반사
  function seaFrame(t) {
    const h = H - hz, X = (W < 760 ? SEA.bigStarMobile : SEA.bigStar)[0] * W;
    sctx.clearRect(0, 0, W, h);
    const stripe = 2, k = 1.8;                           // k: 하늘 몇 배를 바다에 담을지 (클수록 위쪽 하늘까지 비쳐요)
    for (let y = 0; y < h; y += stripe) {
      const d = y / h;                                    // 0 = 수평선, 1 = 화면 맨 아래
      const sy = hz - (y * k) - stripe * k;               // 이 띠에 비칠 하늘의 위치 (거꾸로)
      if (sy < 0) break;
      const dx = Math.sin(y * 0.09 - t * 0.0016 * SEA.speed) * (1 + d * 9) * SEA.wave
               + Math.sin(y * 0.23 + t * 0.0011 * SEA.speed) * (0.5 + d * 3) * SEA.wave;
      sctx.globalAlpha = SEA.reflect * (1 - d * 0.75);
      sctx.drawImage(buf, 0, sy * dpr, W * dpr, stripe * k * dpr, dx, y, W, stripe);
    }
    sctx.globalAlpha = 1;
    // 별빛 길: 큰 별 바로 아래로 반짝이는 가로 줄
    sctx.globalCompositeOperation = 'lighter';
    glints.forEach(gl => {
      const y = gl.d * h, tw = 0.5 + 0.5 * Math.sin(t * 0.002 * gl.sp + gl.ph);
      const a = (gl.warm ? 0.9 : 0.35) * tw * (1 - gl.d * 0.4);
      if (a < 0.03) return;
      sctx.fillStyle = gl.warm ? `rgba(255,228,150,${a})` : `rgba(190,210,255,${a})`;
      const wob = Math.sin(y * 0.09 - t * 0.0016 * SEA.speed) * (1 + gl.d * 9) * SEA.wave;
      sctx.fillRect(gl.x + wob - gl.w / 2, y, gl.w, 1 + gl.d * 1.5);
    });
    sctx.drawImage(pathSpr, X - pathSpr.width / 2, 0);  // 별빛 길의 은은한 빛
    sctx.globalCompositeOperation = 'source-over';
    const dg = sctx.createLinearGradient(0, 0, 0, h);   // 아래로 갈수록 깊고 어둡게
    dg.addColorStop(0, 'rgba(3,20,32,0)'); dg.addColorStop(1, 'rgba(3,20,32,0.4)');
    sctx.fillStyle = dg; sctx.fillRect(0, 0, W, h);
    // 수평선: 가는 빛의 선
    const lg = sctx.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, 'rgba(200,215,255,0)'); lg.addColorStop(0.5, 'rgba(220,228,255,0.45)'); lg.addColorStop(1, 'rgba(200,215,255,0)');
    sctx.fillStyle = lg; sctx.fillRect(0, 0, W, 1);
  }

  paintSky();
  let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(paintSky, 200); });
  if (CALM) return;                                       // 움직임 줄이기를 켠 사람에게는 잔잔한 바다
  let last = 0;
  (function loop(t) {
    if (!document.hidden && t - last > 33) { last = t; seaFrame(t); }   // 초당 30번 정도면 충분해요
    requestAnimationFrame(loop);
  })(0);
}

const REFLECT = { alpha: 0.32, squash: 0.45 };   // ★ 바다에 비친 별: 진하기, 납작한 정도 (1 = 거울처럼 같은 거리)
const STARS = {
  count: 64,              // ★ PC에서 별 개수 (휴대폰은 절반)
  size: [1.5, 7],         // ★ 크기 범위 (px)
  speed: 0.5,             // ★ 흩날리는 속도
  brightness: 0.7,        // ★ 최대 밝기 (0 ~ 1). 거슬리면 낮추세요
  bokeh: 10,              // ★ 흐린 빛 동그라미(보케) 개수. 0이면 없음
  shoot: [4, 11],         // ★ 별똥별 간격 (초): 4~11초 사이 무작위. [0, 0] 이면 별똥별 없음
  defaultOn: true,        // ★ 처음 방문했을 때 켜둘지
};

function setupStars() {
  if (document.body.dataset.fx === 'off') return;
  let on = STARS.defaultOn && !CALM;
  try { const saved = localStorage.getItem('fx'); if (saved) on = saved === 'on'; } catch (e) {}

  const btn = document.createElement('button');
  btn.className = 'fx-toggle';
  btn.type = 'button';
  (document.querySelector('.nav .links.right') || document.querySelector('.nav'))?.appendChild(btn);

  const canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, stars = [], shooters = [], bokeh = [], ripples = [], running = false, nextShoot = 0, t = 0;
  // 보케: 초점이 나간 듯 크고 흐린 빛 동그라미 (사진 속 반짝이 느낌). 아주 천천히 떠다녀요
  function makeBokeh() {
    const warm = Math.random() < 0.55;
    return { x: Math.random() * W, y: Math.random() * H, r: 30 + Math.random() * 80, a: 0.03 + Math.random() * 0.05,
      vx: (Math.random() - 0.5) * 0.08, vy: -0.03 - Math.random() * 0.06, ph: Math.random() * 6.28,
      col: warm ? (Math.random() < 0.5 ? '255,224,122' : '185,232,106') : ['143,199,255', '95,214,255', '157,134,255'][Math.floor(Math.random() * 3)] };
  }
  // 별 모양 보케: 초점이 나간 별빛 (흐린 별)
  const BOKEH_STAR = { type: 'star', v: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.45 : 1, a = i * Math.PI / 5 - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), soft: true };
  function drawBokeh(b) {
    if (!b.spr) {                                       // 흐린 별 그림을 한 번만 만들어 둬요
      const size = Math.ceil(b.r * 1.6); b.spr = document.createElement('canvas'); b.spr.width = b.spr.height = size;
      const c = b.spr.getContext('2d'); c.translate(size / 2, size / 2); c.rotate(b.ph);
      c.filter = `blur(${Math.round(b.r * 0.1)}px)`; c.fillStyle = `rgb(${b.col})`; traceStar(c, BOKEH_STAR, b.r * 0.5); c.fill();
    }
    ctx.globalAlpha = b.a * 1.6 * (0.7 + 0.3 * Math.sin(t * 0.008 + b.ph));
    ctx.drawImage(b.spr, b.x - b.spr.width / 2, b.y - b.spr.height / 2);
    ctx.globalAlpha = 1;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makeStar(top) {
    const r = STARS.size[0] + Math.pow(Math.random(), 2.2) * (STARS.size[1] - STARS.size[0]);   // 작은 별이 대부분, 큰 별은 가끔
    return {
      x: Math.random() * W, y: top ? -10 : Math.random() * H, r,
      vy: (0.15 + Math.random() * 0.35) * STARS.speed, vx: (Math.random() - 0.5) * 0.2,
      spin: Math.random() * Math.PI, vs: (Math.random() - 0.5) * 0.01,
      phase: Math.random() * Math.PI * 2, tw: 0.02 + Math.random() * 0.04,
      kind: randomStar(), prism: Math.random() < 0.18,      // 별 모양은 하나하나 다르게, 가끔 프리즘
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    };
  }
  function shoot() {                        // 별똥별 하나 출발 (왼쪽 위 → 오른쪽 아래)
    const a = (18 + Math.random() * 18) * Math.PI / 180;
    shooters.push({ x: Math.random() * W * 0.6 - W * 0.1, y: Math.random() * H * 0.4, vx: Math.cos(a) * 16, vy: Math.sin(a) * 16, len: 180 + Math.random() * 160, life: 1, prism: Math.random() < 0.3, col: ['143,199,255', '185,166,255', '255,224,122'][Math.floor(Math.random() * 3)], w: 2.5 + Math.random() * 3 });
  }
  function frame() {
    if (!running) return;
    t++;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    bokeh.forEach(b => { b.x += b.vx; b.y += b.vy; if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; } drawBokeh(b); });
    ctx.globalCompositeOperation = 'source-over';
    const hz = SEA_Y || H;                       // 수평선 (이 아래는 바다)
    stars.forEach((s, i) => {
      s.y += s.vy; s.x += s.vx + Math.sin(t * 0.01 + s.phase) * 0.15; s.spin += s.vs;
      if (s.y > hz) {                            // 별이 바다에 닿으면 퐁! 물결이 퍼지고 새 별이 위에서 내려와요
        ripples.push({ x: s.x, y: hz + 4 + Math.random() * 14, r: 2, max: 18 + s.r * 5, a: 0.55 });
        stars[i] = makeStar(true); return;
      }
      const alpha = STARS.brightness * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.tw + s.phase)));
      drawStarShape(ctx, s.x, s.y, s.r, s.kind, s.color, alpha, s.spin, s.prism);
      // 바다에 비친 별: 수평선을 기준으로 거꾸로, 조금 납작하고 흐리게, 물결 따라 좌우로 흔들려요
      const ry = hz + (hz - s.y) * REFLECT.squash;
      if (ry < H) drawStarShape(ctx, s.x + Math.sin(ry * 0.09 - t * 0.03) * 3, ry, s.r * 0.9, s.kind, s.color, alpha * REFLECT.alpha, -s.spin, false, true);
    });
    ripples = ripples.filter(rp => {             // 물결 동그라미 (납작한 타원)
      rp.r += 0.45; rp.a *= 0.975;
      ctx.strokeStyle = `rgba(220,230,255,${rp.a})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
      if (rp.r > 8) { ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r * 0.55, rp.r * 0.12, 0, 0, Math.PI * 2); ctx.stroke(); }
      return rp.r < rp.max && rp.a > 0.03;
    });
    if (STARS.shoot[1] > 0 && t > nextShoot) { shoot(); nextShoot = t + 60 * (STARS.shoot[0] + Math.random() * (STARS.shoot[1] - STARS.shoot[0])); }
    shooters = shooters.filter(s => {
      s.x += s.vx; s.y += s.vy; s.life -= 0.012;
      const tx = s.x - s.vx / 16 * s.len, ty = s.y - s.vy / 16 * s.len;
      const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
      // 물감으로 그은 듯한 굵은 꼬리 (하늘·라일락·노랑 중 하나), 가끔 무지개
      g.addColorStop(0, `rgba(255,250,235,${s.life})`); g.addColorStop(0.12, `rgba(${s.col},${s.life * 0.85})`);
      if (s.prism) { g.addColorStop(0.4, `rgba(185,166,255,${s.life * 0.5})`); g.addColorStop(0.7, `rgba(143,232,200,${s.life * 0.3})`); }
      g.addColorStop(1, `rgba(${s.col},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = s.w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
      if (s.y < hz) {                              // 별똥별도 바다에 흐릿하게 비쳐요
        const m = y => hz + (hz - y) * REFLECT.squash;
        ctx.globalAlpha = REFLECT.alpha * 0.8; ctx.lineWidth = s.w * 0.7;
        ctx.beginPath(); ctx.moveTo(s.x, m(s.y)); ctx.lineTo(tx, m(ty)); ctx.stroke(); ctx.globalAlpha = 1;
      }
      drawStarShape(ctx, s.x, s.y, 9, s.head || (s.head = randomStar()), '#fff8e0', s.life, 0, s.prism);
      if (s.y > hz) { ripples.push({ x: s.x, y: hz + 8, r: 3, max: 60, a: 0.7 }); return false; }   // 바다에 퐁당
      return s.life > 0 && s.x < W + 300 && s.y < H + 300;
    });
    requestAnimationFrame(frame);
  }
  function setOn(v) {
    on = v;
    try { localStorage.setItem('fx', on ? 'on' : 'off'); } catch (e) {}
    btn.textContent = on ? '별 끄기' : '별 켜기';
    btn.setAttribute('aria-pressed', on);
    canvas.classList.toggle('on', on);
    if (on && !running) {
      resize();
      const n = innerWidth < 640 ? Math.round(STARS.count / 2) : STARS.count;
      stars = Array.from({ length: n }, () => makeStar(false));
      bokeh = Array.from({ length: innerWidth < 640 ? 6 : STARS.bokeh }, makeBokeh);
      nextShoot = t + 60 * 2;
      running = true;
      requestAnimationFrame(frame);
    } else if (!on) { running = false; ctx.clearRect(0, 0, W, H); }
  }
  btn.addEventListener('click', () => setOn(!on));
  addEventListener('resize', () => { if (running) resize(); });
  setOn(on);
}

/* ---------- 비정형 별 만들기 ----------
   별마다 꼭짓점 수(4·5·6·8…), 팔 길이, 안쪽 깊이, 기울기가 제각각이에요. 둥글게 부푼 별도 있어요.
   randomStar() → 별 모양 하나 (점 목록)를 만들어 돌려줘요. canvas 와 SVG 모두 같은 모양을 써요. */
function randomStar(rnd = Math.random) {
  const types = ['puffy', 'puffy', 'puffy', 'needle', 'spark', 'star', 'star', 'dot', 'dot', 'moon'];   // ★ 자주 나올 모양은 여러 번
  let type = types[Math.floor(rnd() * types.length)];
  if (type === 'dot') return { type, v: [], soft: false };
  if (type === 'moon') return { type, v: [], soft: false, tilt: rnd() * 6.28, thick: 0.35 + rnd() * 0.25 };
  if (type === 'needle') {                               // 길고 날카로운 4갈래 반짝임 (달·별 포스터처럼)
    const v = [], long = 1, side = 0.55 + rnd() * 0.25, inner = 0.07 + rnd() * 0.05;
    for (let i = 0; i < 8; i++) {
      const tip = i % 2 === 0, a = i * Math.PI / 4 - Math.PI / 2;
      const r = tip ? (i % 4 === 0 ? long : side) : inner;
      v.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return { type, v, soft: false };
  }
  const n = { spark: 4, star: 5, puffy: 5, burst: 8 + Math.floor(rnd() * 5), six: 6 }[type];
  const inner = { spark: 0.12 + rnd() * 0.12, star: 0.34 + rnd() * 0.16, puffy: 0.5 + rnd() * 0.12, burst: 0.38 + rnd() * 0.18, six: 0.28 + rnd() * 0.16 }[type];
  const v = [];
  for (let i = 0; i < n * 2; i++) {
    const tip = i % 2 === 0;
    let r = tip ? 0.62 + rnd() * 0.38 : inner * (0.8 + rnd() * 0.4);   // 팔 길이가 들쭉날쭉
    if (type === 'spark' && tip && i % 4 === 0) r *= 1.35;            // 반짝이는 위아래로 더 길게
    const a = i * Math.PI / n - Math.PI / 2 + (rnd() - 0.5) * 0.22;    // 각도도 살짝씩 비뚤게
    v.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return { type, v, soft: type === 'puffy' || (type === 'star' && rnd() < 0.5) };
}
// 같은 모양을 SVG 경로 글자로 (starBurst 에서 써요)
function starPathD(shape, R = 12, c = 12) {
  if (shape.type === 'moon') { const r = R * 0.7, k = r * (1 - shape.thick); return `M${c} ${c - r}a${r} ${r} 0 1 0 0 ${r * 2}a${k} ${r} 0 1 1 0 ${-r * 2}Z`; }
  if (shape.type === 'dot') return `M${c - R * 0.4} ${c}a${R * 0.4} ${R * 0.4} 0 1 0 ${R * 0.8} 0a${R * 0.4} ${R * 0.4} 0 1 0 ${-R * 0.8} 0`;
  const P = shape.v.map(([x, y]) => [c + x * R, c + y * R]);
  if (!shape.soft) return 'M' + P.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  // 둥근 별: 꼭짓점 사이를 곡선으로
  let d = '';
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (i ? 'Q' : 'M' + ((P[P.length - 1][0] + p[0]) / 2).toFixed(1) + ' ' + ((P[P.length - 1][1] + p[1]) / 2).toFixed(1) + 'Q') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m[0].toFixed(1) + ' ' + m[1].toFixed(1); });
  return d + 'Z';
}
function traceStar(ctx, shape, r) {
  ctx.beginPath();
  if (shape.type === 'dot') { ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); return; }
  if (shape.type === 'moon') {                            // 초승달: 큰 원에서 작은 원을 빼요
    const rr = r * 0.75; ctx.arc(0, 0, rr, -Math.PI / 2, Math.PI / 2, true);
    ctx.ellipse(0, 0, rr * (1 - shape.thick), rr, 0, Math.PI / 2, -Math.PI / 2, false); ctx.closePath(); return;
  }
  const P = shape.v.map(([x, y]) => [x * r, y * r]);
  if (!shape.soft) { P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); return; }
  const L = P[P.length - 1];
  ctx.moveTo((L[0] + P[0][0]) / 2, (L[1] + P[0][1]) / 2);
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
  ctx.closePath();
}
// 이전 이름('sparkle' 'star' 'dot')으로 불러도 비정형 별이 나오게
const shapeCache = {};
function asShape(kind) {
  if (typeof kind === 'object') return kind;
  if (!shapeCache[kind]) shapeCache[kind] = Array.from({ length: 6 }, () => randomStar());
  const list = shapeCache[kind];
  return list[Math.floor(Math.random() * list.length)];
}
const PRISM = ['rgba(122,215,255,', 'rgba(255,159,216,', 'rgba(255,226,122,'];
// 별 하나 그리기 (canvas). prism = true 면 가장자리가 무지개로 갈라져요 (큰 별에만 가끔)
function drawStarShape(ctx, x, y, r, kind, color, alpha, rot, prism, calm) {   // calm = true 면 빛줄기 없이 차분하게
  // 같은 별은 한 번 그려 둔 그림(스프라이트)을 다시 써요 → 별이 많아도 가벼워요
  const shape = asShape(kind);
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0.01) return;
  const rq = Math.max(1, Math.round(r * 2) / 2);
  const key = rq + color + (prism ? 'p' : '') + (calm ? 'c' : '');
  const cache = shape._spr || (shape._spr = {});
  let spr = cache[key];
  if (!spr) {
    if (Object.keys(cache).length > 16) { for (const k in cache) delete cache[k]; }
    const S = 2, ext = rq * (calm || rq < 3.2 ? 1.3 : 4.4) + 4, size = Math.ceil(ext * 2);
    spr = document.createElement('canvas'); spr.width = spr.height = size * S;
    const c = spr.getContext('2d'); c.scale(S, S); c.translate(size / 2, size / 2);
    paintStar(c, shape, rq, color, prism, calm);
    spr._half = size / 2; cache[key] = spr;
  }
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.drawImage(spr, -spr._half, -spr._half, spr._half * 2, spr._half * 2);
  ctx.restore();
}
// 별 하나를 (0,0) 자리에 실제로 그리는 함수 (위 drawStarShape 가 한 번만 불러요)
function paintStar(ctx, shape, r, color, prism, calm) {
  const a = 1, rot = 0;
  if ((r < 3.2 || calm) && !prism) {
    ctx.fillStyle = color; traceStar(ctx, shape, r); ctx.fill(); return;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
  halo.addColorStop(0, hexA(color, a * 0.35)); halo.addColorStop(0.35, hexA(color, a * 0.1)); halo.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = halo; ctx.fillRect(-r * 3.2, -r * 3.2, r * 6.4, r * 6.4);
  if (!calm && r > 5 && (shape.type === 'needle' || shape.type === 'spark')) {
    ctx.save();
    [[r * 4.2, 0.7], [r * 2.6, 0.45]].forEach(([len, k], i) => {
      ctx.rotate(i * Math.PI / 2);
      const lg = ctx.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(255,248,230,0)'); lg.addColorStop(0.5, `rgba(255,248,230,${a * k})`); lg.addColorStop(1, 'rgba(255,248,230,0)');
      ctx.fillStyle = lg; ctx.fillRect(-len, -0.6, len * 2, 1.2);
    });
    ctx.restore();
  }
  if (prism && r > 3) {
    PRISM.forEach((c, i) => {
      ctx.save(); ctx.translate((i - 1) * r * 0.16, (i === 2 ? r * 0.1 : 0));
      ctx.fillStyle = c + (a * 0.5) + ')'; traceStar(ctx, shape, r * 1.06); ctx.fill(); ctx.restore();
    });
  }
  ctx.globalCompositeOperation = 'source-over';
  const body = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  body.addColorStop(0, 'rgba(255,255,250,1)'); body.addColorStop(0.45, hexA(color, 1)); body.addColorStop(1, hexA(color, 0.85));
  ctx.fillStyle = body; traceStar(ctx, shape, r); ctx.fill();
  ctx.restore();
}
// '#ffd76a' 같은 색 + 투명도 → 'rgba(...)'
function hexA(hex, a) {
  if (hex[0] !== '#') return hex;
  const n = parseInt(hex.length === 4 ? hex.slice(1).replace(/./g, m => m + m) : hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, a).toFixed(3)})`;
}

/* =========================================================
   7) starBurst(x, y, 옵션): 그 자리에서 별이 사방으로 톡톡 튀어나와요
   예) starBurst(e.clientX, e.clientY)                → 기본
       starBurst(x, y, { count: 40, spread: 1.5 })    → 더 많이, 더 멀리
   ========================================================= */
let burstLayer = null;
function starBurst(x, y, opt = {}) {
  if (CALM) return;
  if (!burstLayer) { burstLayer = document.createElement('div'); burstLayer.className = 'burst-layer'; document.body.appendChild(burstLayer); }
  const count = opt.count || 18, spread = opt.spread || 1, colors = opt.colors || STAR_COLORS;
  const shards = opt.prism === false ? 0 : Math.round(count * 0.35);   // ★ 프리즘 조각 (다이아몬드 파편처럼 무지개빛)
  for (let i = 0; i < count + shards; i++) {
    const isShard = i >= count;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    const size = (opt.size || 14) * (isShard ? 0.5 + Math.random() * 0.7 : 0.6 + Math.random() * 1.1);
    s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;color:${colors[i % colors.length]}`;
    if (isShard) {                                        // 삐죽한 유리 조각 + 무지개 그라디언트
      const sides = 3 + Math.floor(Math.random() * 2);
      const pts = Array.from({ length: sides }, (_, k) => { const ang = k / sides * 6.28 + Math.random() * 0.8; const rr = 4 + Math.random() * 8; return (12 + Math.cos(ang) * rr).toFixed(1) + ',' + (12 + Math.sin(ang) * rr * 1.6).toFixed(1); }).join(' ');
      const id = 'pz' + Math.random().toString(36).slice(2, 7);
      s.classList.add('shard');
      s.innerHTML = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#7ad7ff"/><stop offset=".35" stop-color="#ff9fd8"/><stop offset=".65" stop-color="#ffe27a"/><stop offset="1" stop-color="#b5f07a"/></linearGradient></defs><polygon points="${pts}" fill="url(#${id})" opacity=".85"/>`;
    } else s.innerHTML = `<path d="${starPathD(randomStar())}" fill="currentColor"/>`;
    burstLayer.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = (60 + Math.random() * 120) * spread * (isShard ? 1.3 : 1);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy * 0.7}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 60}px)) scale(0.4) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random() * 800, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => s.remove());
  }
  // 불꽃놀이처럼 사방으로 뻗는 빛줄기 (낙서 느낌의 가는 선)
  const rays = opt.rays ?? Math.round(count * 0.7);
  for (let i = 0; i < rays; i++) {
    const ray = document.createElement('i');
    const a = (i / rays) * 360 + Math.random() * 14, len = (40 + Math.random() * 70) * spread;
    ray.className = 'burst-ray';
    ray.style.cssText = `left:${x}px;top:${y}px;height:${len}px;--c:${colors[(i * 3) % colors.length]}`;
    burstLayer.appendChild(ray);
    ray.animate([
      { transform: `rotate(${a}deg) translateY(-10px) scaleY(0)`, opacity: 1 },
      { transform: `rotate(${a}deg) translateY(-${len * 0.6}px) scaleY(1)`, opacity: 1, offset: 0.4 },
      { transform: `rotate(${a}deg) translateY(-${len * 1.2}px) scaleY(0.2)`, opacity: 0 }
    ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => ray.remove());
  }
}

/* =========================================================
   8) StarText: 별 알갱이가 모여 글자를 만드는 효과
   new StarText(canvas, { text: 'D-8', gap: 7 })  → 캔버스 가득 글자를 별로 그려요
   .setText('D-7') 글자 바꾸기 · .burst() 펑 흩어지기 · .twinkle() 몇 개 반짝
   마우스를 가까이 대면 별들이 살짝 비켜나요.
   ========================================================= */
class StarText {
  constructor(canvas, opt) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.opt = Object.assign({ gap: 7, fill: 0.6, font: '800 1px sans-serif' }, opt);
    this.p = []; this.mouse = { x: -999, y: -999 };
    this.resize = this.resize.bind(this);
    addEventListener('resize', this.resize);
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); this.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    canvas.addEventListener('pointerleave', () => { this.mouse = { x: -999, y: -999 }; });
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.W = this.c.clientWidth; this.H = this.c.clientHeight;
    this.c.width = this.W * dpr; this.c.height = this.H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.setText(this.opt.text);
  }
  targets(text) {                      // 글자를 몰래 그려보고, 칠해진 칸마다 별 하나 자리
    const off = document.createElement('canvas');
    off.width = this.W; off.height = this.H;
    const o = off.getContext('2d');
    const lines = String(text).split('\n');
    let size = this.H * this.opt.fill / lines.length;
    o.font = this.opt.font.replace('1px', size + 'px');
    const widest = Math.max(...lines.map(l => o.measureText(l).width));
    if (widest > this.W * 0.9) { size *= this.W * 0.9 / widest; o.font = this.opt.font.replace('1px', size + 'px'); }
    o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
    lines.forEach((l, i) => o.fillText(l, this.W / 2, this.H / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
    const data = o.getImageData(0, 0, this.W, this.H).data;
    const g = this.W < 600 ? Math.max(4, this.opt.gap - 2) : this.opt.gap, pts = [];
    for (let y = 0; y < this.H; y += g) for (let x = 0; x < this.W; x += g) if (data[(y * this.W + x) * 4 + 3] > 128) pts.push({ x: x + (Math.random() - 0.5) * 2, y: y + (Math.random() - 0.5) * 2 });
    return pts;
  }
  setText(text) {
    this.opt.text = text;
    const pts = this.targets(text);
    pts.sort(() => Math.random() - 0.5);
    pts.forEach((t, i) => {
      let q = this.p[i];
      if (!q) { q = this.p[i] = this.newParticle(); }
      q.tx = t.x; q.ty = t.y; q.home = true;
    });
    for (let i = pts.length; i < this.p.length; i++) { this.p[i].home = false; }   // 남는 별은 흩어져서 떠다녀요
  }
  newParticle() {
    return {
      x: Math.random() * this.W, y: Math.random() * this.H, vx: 0, vy: 0,
      r: 2 + Math.random() * 2.8, kind: Math.random() < 0.4 ? { type: 'dot', v: [] } : randomStar(), prism: Math.random() < 0.1,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      phase: Math.random() * 6.3, flash: 0, rot: Math.random() * 3
    };
  }
  burst() {
    this.p.forEach(q => { const a = Math.random() * 6.3, s = 6 + Math.random() * 14; q.vx += Math.cos(a) * s; q.vy += Math.sin(a) * s; });
  }
  twinkle() { for (let i = 0; i < 12; i++) { const q = this.p[Math.floor(Math.random() * this.p.length)]; if (q) q.flash = 1; } }
  loop(time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    this.p.forEach(q => {
      if (q.home) { q.vx += (q.tx - q.x) * 0.02; q.vy += (q.ty - q.y) * 0.02; }    // 제자리로 끌려가기 (용수철)
      else { q.vy += 0.01; if (q.y > this.H + 20) { q.y = -10; q.x = Math.random() * this.W; q.vy = 0.3; } }
      const dx = q.x - this.mouse.x, dy = q.y - this.mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 6400) { const f = (6400 - d2) / 6400 * 1.6; q.vx += dx / 40 * f; q.vy += dy / 40 * f; }   // 마우스 피하기
      q.vx *= 0.86; q.vy *= 0.86;
      q.x += q.vx; q.y += q.vy;
      q.flash *= 0.94;
      const a = (q.home ? 0.85 : 0.3) + 0.2 * Math.sin(time * 0.003 + q.phase) + q.flash;
      drawStarShape(ctx, q.x, q.y, q.r * (1 + q.flash * 1.5), q.kind, q.color, a, q.rot, q.prism || q.flash > 0.3);
    });
    requestAnimationFrame(this.loop);
  }
}
