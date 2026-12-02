/* =========================================================
   홈 맨 아래: 활동 연대기 3D 카드 덱
   - 스크롤을 내리면 사진 카드가 한 장씩 앞으로 다가와요.
   - 카드 묶음은 늘 화면 가운데에 오도록 자리를 맞춰요.
   - 맨 앞 카드를 누르면 상세 창이 카드에서 자라나듯 열려요.
   - 오른쪽 아래 버튼으로 분류(ALBUM, MOMENT…)별로 골라 볼 수 있어요.
   (내용은 data/timeline.js 에 있어요)
   ========================================================= */

// ★ 바꿔볼 수 있는 값
const C_STEP = 0.55;        // 카드 한 장 넘기는 데 필요한 스크롤 = 화면 높이의 55%
const C_SMOOTH = 0.1;       // 따라가는 부드러움 (작을수록 더 미끄러지듯)
const C_ANGLE = -18;        // 카드가 비스듬히 돌아간 각도
const C_DEPTH = 220;        // 뒤 카드가 얼마나 멀리 있는지 (px)
const C_SHOW = 6;           // 뒤로 몇 장까지 보여줄지

const cBox = document.getElementById('chrono');          // 길쭉한 스크롤 구간
const cDeck = document.getElementById('chrono-deck');    // 카드 무대
const cDetail = document.getElementById('c-detail');     // 상세 창
const cEase = 'cubic-bezier(.2, .8, .2, 1)';             // 사이트 공통 움직임 공식
const cCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cPad = n => String(n).padStart(2, '0');            // 3 → "03"

let items = [];             // 지금 보여주는 카드들 (분류를 고르면 바뀜)
let cTarget = 0;            // 스크롤로 계산한 "가야 할" 위치
let cPos = 0;               // 지금 보이는 위치 (cTarget 을 부드럽게 따라감)
let openAt = -1;            // 상세 창에 보여주는 카드 순서 (-1 = 닫힘)

/* ---------- 1) 사진 카드 만들기 ---------- */
const allCards = TIMELINE.map((t, i) => {
  const card = document.createElement('button');
  card.className = 'ccard';
  card.setAttribute('aria-label', t.title + ' 자세히 보기');

  const img = document.createElement('img');
  img.src = t.image;
  img.alt = '';

  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = cPad(i + 1) + '  ' + t.title;

  const date = document.createElement('span');
  date.className = 'date';
  date.textContent = t.date;

  card.append(img, label, date);
  card.addEventListener('click', () => {
    const k = items.indexOf(card);
    if (k === Math.round(cPos)) openDetail(k);   // 맨 앞 카드 → 상세 창
    else goTo(k);                                // 뒤의 카드 → 그 카드까지 스크롤
  });
  cDeck.appendChild(card);
  return card;
});

/* ---------- 2) 스크롤 구간 길이와 위치 계산 ---------- */
const lastNo = () => Math.max(items.length - 1, 1);

function setHeight() {
  cBox.style.height = (window.innerHeight * (1 + lastNo() * C_STEP)) + 'px';
}
function fromScroll() {
  const length = cBox.offsetHeight - window.innerHeight;
  const p = (window.scrollY - cBox.offsetTop) / length;   // 0(시작) ~ 1(끝)
  return Math.min(1, Math.max(0, p)) * lastNo();
}
function goTo(k, instant) {
  k = Math.min(items.length - 1, Math.max(0, k));
  const length = cBox.offsetHeight - window.innerHeight;
  const top = cBox.offsetTop + (k / lastNo()) * length;
  window.scrollTo({ top, behavior: instant || cCalm ? 'instant' : 'smooth' });
  if (instant) cPos = cTarget = k;                 // 바로 그 자리로 (상세 창에서 넘길 때)
}

/* ---------- 3) 카드 배치: 묶음 전체가 화면 가운데에 오게 ---------- */
function layout() {
  const w = items[0] ? items[0].offsetWidth : 300;
  const small = window.innerWidth < 640;           // 휴대폰이면 간격을 좁게
  const stepX = w * (small ? 0.2 : 0.42);          // 뒤로 갈수록 오른쪽으로
  const stepY = w * (small ? 0.07 : 0.09);         // 뒤로 갈수록 위로

  // 뒤에 남은 카드 수만큼 묶음이 길어지니, 그 절반만큼 왼쪽·아래로 당겨서 가운데 맞추기
  const visible = Math.min(items.length - 1 - cPos, C_SHOW - 2);
  const shiftX = -visible * stepX * 0.5;
  const shiftY = visible * stepY * 0.5;

  items.forEach((card, k) => {
    const d = k - cPos;                            // 맨 앞에서 몇 장 뒤인지
    let x, y, z, angle, opacity;
    if (d >= 0) {                                  // 아직 안 본 카드: 대각선으로 줄지어 뒤로
      x = shiftX + d * stepX;
      y = shiftY - d * stepY;
      z = -d * C_DEPTH;
      angle = C_ANGLE;
      opacity = d > C_SHOW ? Math.max(0, 1 - (d - C_SHOW)) : 1;
    } else {                                       // 지나간 카드: 왼쪽으로 빠지며 흐려짐
      x = shiftX + d * w * 1.4;
      y = shiftY;
      z = -d * 60;
      angle = C_ANGLE + d * 14;
      opacity = Math.min(1, Math.max(0, 1.2 + d * 1.6));   // 살짝 지나간 뒤부터 흐려짐
    }
    card.style.transform =
      `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${angle}deg)`;
    card.style.opacity = opacity;
    card.style.zIndex = 1000 - Math.round(d * 10);
    card.style.pointerEvents = opacity > 0.3 ? 'auto' : 'none';
    card.classList.toggle('front', Math.round(cPos) === k);
  });
}

/* ---------- 4) 아래 진행 표시 ---------- */
const cNow = document.getElementById('c-now');
const cBar = document.getElementById('c-bar');
function progress() {
  cNow.textContent = cPad(Math.round(cPos) + 1);
  document.getElementById('c-total').textContent = cPad(items.length);
  cBar.style.width = (items.length > 1 ? cPos / lastNo() * 100 : 100) + '%';
}

/* ---------- 5) 매 순간 반복 ---------- */
function cLoop() {
  cTarget = fromScroll();
  if (openAt < 0) {                                // 상세 창이 열려 있을 땐 멈춰 있기
    cPos = cCalm ? cTarget : cPos + (cTarget - cPos) * C_SMOOTH;
  }
  layout();
  progress();
  requestAnimationFrame(cLoop);
}

/* ---------- 6) 분류 버튼 (ALL + data 에 적힌 분류들) ---------- */
const filterBox = document.getElementById('c-filter');
const kinds = ['ALL', ...new Set(TIMELINE.map(t => t.category))];
kinds.forEach(kind => {
  const b = document.createElement('button');
  b.className = 'pill';
  b.textContent = kind;
  b.addEventListener('click', () => useFilter(kind));
  filterBox.appendChild(b);
});

function useFilter(kind) {
  [...filterBox.children].forEach(b => b.classList.toggle('on', b.textContent === kind));
  items = allCards.filter((card, i) => kind === 'ALL' || TIMELINE[i].category === kind);
  allCards.forEach(card => { card.hidden = !items.includes(card); });
  setHeight();
  if (window.scrollY > cBox.offsetTop) goTo(0, true);   // 구간 안에 있었다면 첫 장으로
  cPos = cTarget = fromScroll();
}

/* ---------- 7) 상세 창: 카드에서 자라나듯 열기 ---------- */
const cPhoto = document.getElementById('c-photo');
const parts = () => cDetail.querySelectorAll('.cd-meta, h2, .cd-text, .cd-row:not([hidden]), .cd-ctrl');

// 상자 A 자리에서 상자 B 자리로 옮겨 보이게 하는 변형 (FLIP)
function flipFrom(from, to) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

function fill(k) {
  const t = TIMELINE[allCards.indexOf(items[k])];
  cPhoto.querySelector('img').src = t.image;
  document.getElementById('c-meta').textContent = cPad(k + 1) + ' / ' + cPad(items.length) + ' · ' + t.category;
  document.getElementById('c-title').textContent = t.title;
  document.getElementById('c-text').textContent = t.text;
  document.getElementById('c-date').textContent = t.date;
  document.getElementById('c-note').textContent = t.note;
  document.getElementById('c-note-row').hidden = !t.note;
}

function openDetail(k) {
  openAt = k;
  fill(k);
  cDetail.showModal();
  if (cCalm) return;
  const card = items[k];
  const from = card.getBoundingClientRect();
  const to = cPhoto.getBoundingClientRect();
  card.style.visibility = 'hidden';                // 카드는 잠깐 숨기고, 사진이 그 자리에서 출발
  cPhoto.animate([{ transform: flipFrom(from, to), borderRadius: '6px' }, { transform: 'none' }],
    { duration: 700, easing: cEase });
  cDetail.animate([{ backgroundColor: 'rgba(11,16,48,0)' }, { backgroundColor: 'rgba(11,16,48,.94)' }],
    { duration: 400, easing: 'ease' });
  parts().forEach((el, n) => el.animate(
    [{ opacity: 0, transform: 'translateY(14px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 600, delay: 300 + n * 70, easing: cEase, fill: 'backwards' }));
}

function closeDetail() {
  if (openAt < 0) return;
  const card = items[openAt];
  const finish = () => {
    cDetail.close();
    card.style.visibility = '';
    cDetail.getAnimations({ subtree: true }).forEach(a => a.cancel());
    openAt = -1;
  };
  if (cCalm) return finish();
  card.style.visibility = '';
  const to = card.getBoundingClientRect();         // 돌아갈 카드 자리
  card.style.visibility = 'hidden';
  const from = cPhoto.getBoundingClientRect();
  parts().forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }));
  cDetail.animate([{ backgroundColor: 'rgba(11,16,48,.94)' }, { backgroundColor: 'rgba(11,16,48,0)' }],
    { duration: 450, delay: 100, fill: 'forwards' });
  cPhoto.animate([{ transform: 'none' }, { transform: flipFrom(to, from), borderRadius: '6px' }],
    { duration: 500, easing: cEase, fill: 'forwards' }).onfinish = finish;
}

// 상세 창 안에서 이전/다음: 덱도 같이 그 카드로 옮겨둬요 (닫을 때 제자리로 돌아가게)
function step(dir) {
  const k = openAt + dir;
  if (k < 0 || k >= items.length) return;
  items[openAt].style.visibility = '';
  openAt = k;
  goTo(k, true);
  layout();
  items[k].style.visibility = 'hidden';
  const run = () => fill(k);
  if (cCalm) return run();
  const swap = [cPhoto, ...parts()];
  const outs = swap.map(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }));
  Promise.all(outs.map(a => a.finished))
    .then(() => {
      run();
      outs.forEach(a => a.cancel());              // 사라지기 효과는 지워야 새 내용이 계속 보여요
      swap.forEach((el, n) => el.animate(
        [{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 450, delay: n * 40, easing: cEase, fill: 'backwards' }));
    });
}

document.getElementById('c-close').addEventListener('click', closeDetail);
document.getElementById('c-prev').addEventListener('click', () => step(-1));
document.getElementById('c-next').addEventListener('click', () => step(1));
cDetail.addEventListener('cancel', e => { e.preventDefault(); closeDetail(); });   // ESC 키

/* ---------- 8) 키보드 ← → ---------- */
document.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const dir = e.key === 'ArrowLeft' ? -1 : 1;
  if (openAt >= 0) return step(dir);
  const r = cBox.getBoundingClientRect();
  if (r.top <= 1 && r.bottom >= window.innerHeight - 1) {   // 연대기 구간을 보고 있을 때만
    e.preventDefault();
    goTo(Math.round(cPos) + dir);
  }
});

window.addEventListener('resize', setHeight);
useFilter('ALL');
cLoop();
