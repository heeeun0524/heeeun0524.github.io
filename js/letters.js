/* =========================================================
   나에게 재현이란? : 안개꽃 다발
   - 팬의 답 하나 = 안개꽃 한 송이. 스크롤을 내리면 아래(리본 쪽)부터 위로 꽃이 차올라요.
   - 꽃을 누르면 꽃다발이 왼쪽으로 부드럽게 비켜나고, 오른쪽에 유리 창이 떠서 답을 넘겨볼 수 있어요.
     (← → 키, 아무 꽃이나 버튼, ESC 로 닫기)
   - 답은 data/letters.js 의 answer 를 읽어요. 답이 비어 있는 팬은 꽃이 되지 않아요.
   ★ 바꿔볼 값은 아래 BQ 에 있어요
   ========================================================= */

const BQ = {
  fillAt: 0.85,        // ★ 스크롤을 몇 % 내렸을 때 꽃다발이 가득 찰지 (0.85 = 85%)
  flower: 0.62,        // ★ 안개꽃 크기 (1 = 크게, 0.5 = 작게)
  stems: 70,           // ★ 줄기 개수
};

const answers = LETTERS.map((l, i) => ({ ...l, i })).filter(l => l.answer);
const N = answers.length;
const svg = document.getElementById('bq-svg');
const stage = document.getElementById('bq-stage');
const panel = document.getElementById('bq-panel');
document.getElementById('bq-total').textContent = N;

/* ---------- 1) 꽃 자리 정하기: 해바라기 씨앗처럼 황금각(137.5°)으로 돌려가며 고르게 ----------
   꽃다발 머리 = 가운데 (300, 260) 의 둥근 타원. 아래쪽부터 차오르도록 y 가 큰 순서로 정렬해요. */
const GOLD = Math.PI * (3 - Math.sqrt(5));
// ★ 꽃다발 모양 (레퍼런스: 가운데 큰 파란 수국 + 둘레를 감싼 안개꽃 + 겹겹이 접힌 포장지 + 큰 리본)
//   안개꽃 한 송이 = 팬 한 명의 답. 수국 둘레(고리 모양)에 대부분, 일부는 수국 위에 흩뿌려져요
const HEAD = { x: 300, y: 235, rx: 215, ry: 165 };   // ★ 꽃 머리 가운데와 크기
const spots = answers.map((a, k) => {
  const h = n => { const v = Math.sin((k + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };   // 꽃마다 고정된 무작위 수
  const t = h(1) * Math.PI * 2;
  const inner = h(2) < 0.2;                                         // 5송이 중 1송이쯤은 수국 위에
  const r = inner ? Math.sqrt(h(3)) * 0.68 : 0.74 + 0.3 * h(3);
  return { x: HEAD.x + Math.cos(t) * r * HEAD.rx, y: HEAD.y + Math.sin(t) * r * HEAD.ry * (Math.sin(t) > 0 ? 0.8 : 1), s: (0.75 + ((k * 7) % 10) / 20) * BQ.flower, a };
});
spots.sort((p, q) => (q.y - p.y) + (Math.random() - 0.5) * 60);

/* ---------- 2) 그림 그리기: 줄기 → 꽃 → 리본 ---------- */
const NS = 'http://www.w3.org/2000/svg';
// 오일파스텔로 칠한 듯한 그림: 울퉁불퉁한 가장자리 + 거친 질감 (filter: pastel)
let seedB = 11; const rB = () => (seedB = (seedB * 16807) % 2147483647) / 2147483647;
const HYD = ['#5f7fd6', '#7b98e6', '#97b2f2', '#b3c8fb', '#6c8ad8'];   // ★ 수국 색 (파란 계열)
const hydrangea = Array.from({ length: 230 }, () => {                  // 가운데 큰 수국: 꽃잎 4장짜리 작은 꽃 수백 개가 모인 둥근 덩어리 (그림만)
  const t = rB() * 6.28, r = Math.sqrt(rB()) * 0.78;
  const x = HEAD.x + Math.cos(t) * r * HEAD.rx, y = HEAD.y - 6 + Math.sin(t) * r * HEAD.ry * 0.95, z = 8 + rB() * 7;
  const c = HYD[Math.floor(rB() * HYD.length)];
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(rB() * 90).toFixed(0)})" fill="${c}">${[0, 1, 2, 3].map(n => `<ellipse cx="${(Math.cos(n * 1.57) * z * 0.55).toFixed(1)}" cy="${(Math.sin(n * 1.57) * z * 0.55).toFixed(1)}" rx="${(z * 0.55).toFixed(1)}" ry="${(z * 0.42).toFixed(1)}" transform="rotate(${n * 90} ${(Math.cos(n * 1.57) * z * 0.55).toFixed(1)} ${(Math.sin(n * 1.57) * z * 0.55).toFixed(1)})"/>`).join('')}<circle r="${(z * 0.16).toFixed(1)}" fill="#eef3ff"/></g>`;
}).join('');
const leaves = Array.from({ length: 22 }, (_, k) => {                 // 안개꽃 사이 가는 초록 줄기·잎
  const t = (k / 22) * 6.28 + rB() * 0.25, x = HEAD.x + Math.cos(t) * HEAD.rx * 0.98, y = HEAD.y + Math.sin(t) * HEAD.ry * 0.9;
  if (y > 330) return '';
  return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(5 + rB() * 4).toFixed(0)}" ry="${(14 + rB() * 8).toFixed(0)}" transform="rotate(${(t * 57.3 + 90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${rB() < 0.5 ? '#6f9a62' : '#8fb27e'}"/>`;
}).join('');
svg.innerHTML = `
  <defs>
    <g id="fl"><circle r="9" fill="transparent"/>${[0, 1, 2, 3, 4].map(n => `<circle cx="${(Math.cos(n * 1.257) * 3.4).toFixed(2)}" cy="${(Math.sin(n * 1.257) * 3.4).toFixed(2)}" r="3.1" fill="#fffdf6"/>`).join('')}<circle r="1.6" fill="#f3f7d6"/></g>
    <filter id="pastel" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" result="w"/>
      <feDisplacementMap in="SourceGraphic" in2="w" scale="16" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="9" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.45" result="h"/>
      <feComposite in="d" in2="h" operator="in"/>
    </filter>
    <filter id="pastel-s" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="w"/>
      <feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="9" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1.5" result="h"/>
      <feComposite in="d" in2="h" operator="in"/>
    </filter>
  </defs>
  <!-- 뒤쪽 포장지: 모서리가 뾰족하게 접힌 종이 여러 장이 부채처럼 펼쳐져요 (하늘색 · 흰색) -->
  <g class="bq-paper" filter="url(#pastel-s)">
    <path d="M300 560 L40 330 L18 170 L120 96 Z" fill="#7fb4e6"/>
    <path d="M300 560 L560 330 L582 170 L480 96 Z" fill="#6aa3dc"/>
    <path d="M300 560 L70 230 L150 52 L300 120 Z" fill="#a9d1f2"/>
    <path d="M300 560 L530 230 L450 52 L300 120 Z" fill="#94c3ee"/>
    <path d="M300 540 L110 300 L210 40 L390 40 L490 300 Z" fill="#e3f0fb" opacity=".95"/>
  </g>
  <g filter="url(#pastel)">${leaves}</g>
  <g class="bq-stems" id="bq-stems"></g>
  <g filter="url(#pastel)" class="bq-hyd">${hydrangea}</g>
  <g class="bq-flowers" id="bq-flowers"></g>
  <!-- 앞쪽 포장지: 양쪽에서 겹쳐 감싼 종이 두 장 (V) + 리본 아래로 이어지는 소매 -->
  <g class="bq-wrap" filter="url(#pastel-s)">
    <path d="M86 300 L196 352 L318 572 L262 576 Z" fill="#cfe6f7"/>
    <path d="M514 300 L404 352 L282 572 L338 576 Z" fill="#a9d1f2"/>
    <path d="M150 360 Q300 420 450 360 L330 570 L270 570 Z" fill="#8ec0ea" opacity=".9"/>
    <path d="M262 560 L338 560 L360 700 Q300 716 240 700 Z" fill="#8ec0ea"/>
    <path d="M262 560 L292 560 L282 708 L240 700 Z" fill="#cfe6f7"/>
  </g>
  <!-- 큰 리본: 고리 두 개 + 길게 늘어진 꼬리 -->
  <g class="bq-ribbon" filter="url(#pastel-s)">
    <path d="M300 572 C246 520 190 540 200 580 C210 618 266 602 300 576 Z" fill="#7fb8f0"/>
    <path d="M300 572 C354 520 410 540 400 580 C390 618 334 602 300 576 Z" fill="#6aa9ea"/>
    <path d="M292 580 C270 630 262 670 236 716 L256 720 C276 676 290 636 304 586 Z" fill="#7fb8f0"/>
    <path d="M308 580 C328 626 346 664 372 708 L352 714 C334 672 318 632 298 586 Z" fill="#5f9fe4"/>
    <ellipse cx="300" cy="576" rx="13" ry="11" fill="#9fcaf5"/>
  </g>`;
const stemsG = svg.querySelector('#bq-stems'), flowersG = svg.querySelector('#bq-flowers');
for (let k = 0; k < BQ.stems; k++) {                // 줄기: 아무 꽃에서 리본 묶음까지, 묶음 아래로는 모아서 쭉
  const p = spots[Math.floor(k * spots.length / BQ.stems)];
  const path = document.createElementNS(NS, 'path');
  const endX = 300 + (k / BQ.stems - 0.5) * 50;
  path.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${((p.x + 300) / 2).toFixed(1)} ${((p.y + 560) / 2 + 30).toFixed(1)} 300 560 L${endX.toFixed(1)} 690`);
  stemsG.appendChild(path);
}
const flowerEls = spots.map((p, k) => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'fl');
  g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(k * 47) % 360}) scale(${p.s.toFixed(2)})`);
  g.innerHTML = '<use href="#fl"/>';
  g.dataset.k = k;
  flowersG.appendChild(g);
  return g;
});

/* ---------- 3) 스크롤하면 꽃이 차올라요 ---------- */
const box = document.getElementById('bouquet');
const countOut = document.getElementById('bq-count');
let shown = 0;
function onScroll() {
  const r = box.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const want = Math.min(N, Math.round(p / BQ.fillAt * N));
  if (want === shown) return;
  for (let k = Math.min(want, shown); k < Math.max(want, shown); k++) flowerEls[k].classList.toggle('on', k < want);
  shown = want;
  countOut.textContent = shown;
  document.getElementById('bq-hint').textContent = shown >= N ? '꽃을 눌러 답을 읽어보세요 ✦' : '스크롤을 내려 꽃다발을 채워주세요';
  stage.classList.toggle('full', shown >= N);
}
addEventListener('scroll', onScroll, { passive: true });
if (CALM) { flowerEls.forEach(f => f.classList.add('on')); shown = N; countOut.textContent = N; }
onScroll();

/* ---------- 4) 꽃을 누르면: 꽃다발은 왼쪽으로, 오른쪽에 유리 창 ---------- */
let current = -1;
// ★ 돋보기: 마우스를 꽃다발 위에 올리면 가장 가까운 꽃이 크게, 주변 꽃도 조금씩 커져요.
//   정확히 꽃 위가 아니어도 '가장 가까운 꽃'이 눌려서, 작은 꽃도 쉽게 고를 수 있어요.
const LENS = { pick: 34, radius: 70, max: 3.4 };   // ★ pick = 이 거리 안의 꽃을 잡아요 / radius = 커지는 범위 / max = 가장 가까운 꽃 확대 배율
let nearK = -1, lensOn = [];
function svgPoint(e) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function lens(e) {
  const p = svgPoint(e);
  let best = -1, bestD = LENS.pick;
  lensOn.forEach(k => { flowerEls[k].style.removeProperty('--z'); flowerEls[k].classList.remove('near'); });
  lensOn = [];
  for (let k = 0; k < shown; k++) {
    const d = Math.hypot(spots[k].x - p.x, spots[k].y - p.y);
    if (d < LENS.radius) {
      const z = 1 + (LENS.max - 1) * Math.pow(1 - d / LENS.radius, 2) * 0.6;
      flowerEls[k].style.setProperty('--z', z.toFixed(2));
      lensOn.push(k);
    }
    if (d < bestD) { bestD = d; best = k; }
  }
  nearK = best;
  if (best >= 0) { flowerEls[best].style.setProperty('--z', LENS.max); flowerEls[best].classList.add('near'); if (!lensOn.includes(best)) lensOn.push(best); }
  svg.classList.toggle('picking', best >= 0);
}
svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lens(e); });
svg.addEventListener('pointerleave', () => { lensOn.forEach(k => { flowerEls[k].style.removeProperty('--z'); flowerEls[k].classList.remove('near'); }); lensOn = []; nearK = -1; svg.classList.remove('picking'); });
svg.addEventListener('click', e => {
  if (e.pointerType !== 'mouse' && e.pointerType !== undefined && e.pointerType !== '') lens(e);   // 손가락으로 누르면 그 자리 기준으로 찾기
  if (nearK < 0) lens(e);
  if (nearK >= 0) openAnswer(nearK);
});
function openAnswer(k) {
  const first = current < 0;
  if (current >= 0) flowerEls[current].classList.remove('sel');
  current = (k + N) % N;
  flowerEls[current].classList.add('sel');
  const a = spots[current].a;
  document.getElementById('bq-no').textContent = 'No. ' + String(current + 1).padStart(3, '0') + ' / ' + N;
  document.getElementById('bq-answer').textContent = a.answer;
  document.getElementById('bq-who').textContent = 'From. ' + a.name + (a.since ? ' · since ' + a.since : '');
  if (first) {
    panel.hidden = false;
    stage.classList.add('split');                    // CSS: 꽃다발이 왼쪽으로 비켜나요
    if (!CALM) panel.animate([{ opacity: 0, transform: 'translateX(40px) scale(.94)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' });
  } else if (!CALM) {
    document.getElementById('bq-body').animate([{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  const b = flowerEls[current].getBoundingClientRect();
  starBurst(b.left + b.width / 2, b.top + b.height / 2, { count: 8, spread: 0.4, size: 9 });
}
function closeAnswer() {
  if (current < 0) return;
  flowerEls[current].classList.remove('sel');
  current = -1;
  stage.classList.remove('split');
  if (CALM) { panel.hidden = true; return; }
  panel.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(40px) scale(.96)', filter: 'blur(10px)' }], { duration: 400, easing: 'ease' }).finished.then(() => { if (current < 0) panel.hidden = true; });
}
document.getElementById('bq-close').addEventListener('click', closeAnswer);
document.getElementById('bq-prev').addEventListener('click', () => openAnswer(current - 1));
document.getElementById('bq-next').addEventListener('click', () => openAnswer(current + 1));
document.getElementById('bq-random').addEventListener('click', () => openAnswer(Math.floor(Math.random() * Math.max(shown, 1))));
addEventListener('keydown', e => {
  if (current < 0) return;
  if (e.key === 'ArrowRight') openAnswer(current + 1);
  if (e.key === 'ArrowLeft') openAnswer(current - 1);
  if (e.key === 'Escape') closeAnswer();
});
