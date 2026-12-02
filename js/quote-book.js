/* =========================================================
   어록 페이지: 책장 + 넘겨 읽는 책
   ① 책장: 연도 하나 = 책 한 권. 처음엔 책등(옆면)만 보여요.
      스크롤을 내리면 책장이 왼쪽 → 오른쪽으로 흘러가고, 가운데에 온 책이 책장에서 빠져나와
      돌아서며 표지를 보여줘요. 어록이 많은 해일수록 책등이 두꺼워요.
   ② 책 읽기: 책을 누르면 화면에 책이 펼쳐지고, 종이처럼 한 장씩 넘어가요 (FlipHTML5 처럼).
      오른쪽(2할)에는 소설책 목차처럼 어록 순서가 있어요. 목차를 누르면 그 쪽까지 촤라락 넘어가요.
      주소 끝에 #2024 처럼 붙어서 '뒤로 가기'로 책장에 돌아올 수 있어요.
   ★ 바꿔볼 값은 아래 BOOK 에 있어요. 모양은 style.css 10번 구역.
   ========================================================= */

const BOOK = {
  spineMin: 46,         // ★ 가장 얇은 책등 두께 (px)
  spinePer: 0.42,       // ★ 어록 1개당 더해지는 두께 (px) → 어록이 많을수록 두꺼워요
  cover: 250,           // ★ 표지 폭 (px, 휴대폰은 자동으로 작아져요)
  height: 340,          // ★ 책 높이 (px)
  colors: [             // ★ 책 색 (연도 순서대로 돌아가며) — 크레용 같은 단색
    ['#ffe07a', '#e8c24c'], ['#b9e86a', '#94c64a'], ['#8fc7ff', '#679fe0'], ['#b9a6ff', '#957fe8'], ['#ffc38a', '#e59f62']
  ],
  flipMs: 900,          // ★ 한 장 넘기는 시간 (1000 = 1초)
};

/* ---------- 연도별로 묶기 ---------- */
const sorted = [...QUOTES].sort((a, b) => a.date.localeCompare(b.date));
const byYear = {};
sorted.forEach(q => { const y = q.date.slice(0, 4); (byYear[y] = byYear[y] || []).push(q); });
const years = Object.keys(byYear).sort();               // 2023, 2024 …
const mobileBook = () => innerWidth < 640;

/* =========================================================
   ① 책장
   ========================================================= */
const shelf = document.getElementById('shelf');
const row = document.getElementById('shelf-row');
shelf.style.height = (years.length * 70 + 100) + 'svh';   // 책 한 권당 화면 70% 만큼 스크롤

// 책장 순서: 왼쪽 = 최신, 오른쪽 = 처음 → 스크롤하면 책장이 오른쪽으로 흘러가며 다음 해가 가운데로 와요
const books = years.slice().reverse().map(year => {
  const list = byYear[year];
  const idx = years.indexOf(year);
  const [c1, c2] = BOOK.colors[idx % BOOK.colors.length];
  const el = document.createElement('button');
  el.className = 'book';
  el.dataset.year = year;
  el.setAttribute('aria-label', year + '년 어록 ' + list.length + '개 펼치기');
  el.style.setProperty('--c1', c1);
  el.style.setProperty('--c2', c2);
  el.innerHTML = `
    <span class="b-face b-spine"><i class="b-star">✦</i><b>${year}</b><span>JAEHYUN QUOTES</span><em>${list.length}</em></span>
    <span class="b-face b-cover">
      <span class="b-blob a"></span><span class="b-blob b"></span>
      <span class="b-tiny">Jaehyun's words · Vol.${String(idx + 1).padStart(2, '0')}</span>
      <b class="b-year">${year}</b>
      <span class="b-count">✦ ${list.length} quotes</span>
      <span class="b-open">Open the book →</span>
    </span>
    <span class="b-face b-back"></span>`;
  el.addEventListener('click', () => { if (el.classList.contains('focus')) openBook(year); else scrollToBook(year); });
  row.appendChild(el);
  return { el, year, n: list.length, idx };
});

function dims() {
  const s = mobileBook() ? 0.7 : 1;
  return { cover: BOOK.cover * s, h: BOOK.height * s, s };
}
function spineOf(b) { return (BOOK.spineMin + b.n * BOOK.spinePer) * dims().s; }

let focusPos = 0, focusTarget = 0, shelfDrawn = false;
function shelfProgress() {
  const r = shelf.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  // 책마다 잠깐 머물도록: 구간의 가운데 50% 동안만 다음 책으로 넘어가고, 나머지는 멈춰 있어요
  const raw = p * (years.length - 1), k = Math.floor(raw), frac = raw - k;
  const t = Math.min(1, Math.max(0, (frac - 0.25) / 0.5));
  focusTarget = Math.min(years.length - 1, k + t * t * (3 - 2 * t));   // 0 = 첫 해(맨 오른쪽 책) … 마지막 해
}
function layoutShelf() {
  const { cover, h } = dims();
  // 가운데에 와야 할 책 = 오른쪽 끝에서 focusPos 번째 (books 는 최신→처음 순서)
  const center = books.length - 1 - focusPos;
  let x = 0;
  const slots = books.map((b, i) => {
    const f = Math.max(0, 1 - Math.abs(i - center));      // 1 = 정가운데, 0 = 멀리
    const ease = f * f * (3 - 2 * f);
    const w = spineOf(b) + (cover - spineOf(b)) * ease + ease * 40;   // 돌아선 책은 표지 폭만큼 자리를 차지해요
    const slot = { b, x, w, f: ease };
    x += w + 6;
    return slot;
  });
  // 가운데 책의 중심이 화면 가운데에 오도록 전체를 옮기기
  const ci = Math.round(center), frac = center - Math.floor(center);
  const lo = slots[Math.floor(center)], hi = slots[Math.min(slots.length - 1, Math.ceil(center))];
  const cx = (lo.x + lo.w / 2) * (1 - frac) + (hi.x + hi.w / 2) * frac;
  row.style.transform = `translateX(${(innerWidth / 2 - cx).toFixed(1)}px)`;
  slots.forEach(({ b, x, w, f }) => {
    const sp = spineOf(b);
    b.el.style.setProperty('--spine', sp + 'px');
    b.el.style.setProperty('--cover', cover + 'px');
    b.el.style.setProperty('--h', h + 'px');
    // 책등만 보이다가(0도) → 앞으로 빠져나오며(z) 살짝 들리고(y) 돌아서서(-90도) 표지가 보여요
    b.el.style.transform = `translateX(${(x + w / 2 - sp / 2).toFixed(1)}px) translateY(${(-f * 26).toFixed(1)}px) translateZ(${(f * 120).toFixed(1)}px) rotateY(${(-f * 88).toFixed(1)}deg)`;
    b.el.style.zIndex = Math.round(f * 10);
    b.el.classList.toggle('focus', f > 0.85);
  });
  void ci;
}
function shelfLoop() {
  const gap = focusTarget - focusPos;
  if (Math.abs(gap) > 0.0005 || !shelfDrawn) {               // 움직일 게 있을 때만 다시 그리기
    focusPos = Math.abs(gap) < 0.0005 || CALM ? focusTarget : focusPos + gap * 0.1;   // 부드럽게 따라가기
    layoutShelf();
    shelfDrawn = true;
  }
  requestAnimationFrame(shelfLoop);
}
function scrollToBook(year) {
  const i = years.indexOf(year);
  const r = shelf.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + (i / Math.max(1, years.length - 1)) * (r.height - innerHeight) + 2, behavior: CALM ? 'auto' : 'smooth' });
}
// 3D로 돌아선 표지는 브라우저가 클릭 영역을 제대로 못 잡아요 → 책장 전체에서 클릭을 받아, 눌린 자리가 표지 안이면 책을 열어요
document.querySelector('.shelf-stage').addEventListener('click', e => {
  const cover = document.querySelector('.book.focus .b-cover');
  if (!cover || e.target.closest('.book:not(.focus)')) return;
  const r = cover.getBoundingClientRect();
  if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
    e.stopPropagation();
    openBook(cover.closest('.book').dataset.year);
  }
}, true);
addEventListener('scroll', shelfProgress, { passive: true });
addEventListener('resize', () => { shelfProgress(); shelfDrawn = false; });
shelfProgress();
focusPos = focusTarget;
requestAnimationFrame(shelfLoop);

/* =========================================================
   ② 책 읽기 (종이처럼 넘어가는 책)
   - 장(leaf) 하나에 앞면·뒷면 두 쪽. 넘기면 왼쪽으로 반 바퀴(-180도) 돌아요.
   - PC: 두 쪽 펼침 / 휴대폰: 한 쪽씩 (뒷면은 빈 종이)
   ========================================================= */
const reader = document.getElementById('reader');
const fb = document.getElementById('fb');
const tocList = document.getElementById('toc-list');
let leaves = [], cur = 0, openYear = null, single = false, pages = [];

function pageHTML(p) {
  if (p.kind === 'title') return `<div class="pg-title"><span class="tiny">Jaehyun's words</span><b class="glow">${p.year}</b><span>${p.n} quotes</span><i>사랑은 넘쳐야 해 ✦</i></div>`;
  if (p.kind === 'end') return `<div class="pg-title end"><b>The end</b><i>다음 해에도 재현이의 말들을 모을게요 ✦</i></div>`;
  if (p.kind === 'blank') return '';
  const q = p.q;
  // ★ 레이아웃에 변수 주기: 어록 길이·이유 개수·번호에 따라 쪽마다 배치가 달라져요 (잡지처럼)
  //   어록 쪽 4가지(qa 가운데 / qb 크게 아래 / qc 테이프 붙인 카드 / qd 세로 번호)
  //   이유 쪽 5가지(0개 / 1개 큰 인용 / 2~3개 지그재그 또는 이어진 선 / 4개 이상 두 단)
  const long = q.text.length > 40;
  const qLay = ['qa', 'qb', 'qc', 'qd'][(p.no * 7 + (long ? 1 : 0)) % 4];
  const quoteHTML = `<div class="pg-quote ${qLay}">
    <span class="pg-no">No. ${String(p.no).padStart(3, '0')}</span>
    <i class="pg-mark">“</i>
    <p class="pg-text">${esc(q.text)}</p>
    <p class="pg-meta">${esc(q.date)} · ${esc(q.source || '')}</p>
  </div>`;
  const rs = q.reasons || [];
  const wLay = rs.length === 0 ? 'w0' : rs.length === 1 ? 'w1' : rs.length <= 3 ? (p.no % 2 ? 'wz' : 'wl') : 'wg';
  const reasonsHTML = `<div class="pg-why ${wLay}">
    <p class="pg-why-h"><span>Why we <em>love it</em></span><small>${rs.length}개의 이유</small></p>
    ${rs.length ? `<ul>${rs.map(r => `<li><p>${esc(r.text)}</p><b>— ${esc(r.name)}</b></li>`).join('')}</ul>`
                : `<p class="pg-why-empty"><i>?</i>아직 적힌 이유가 없어요.<br>이 어록을 좋아하는 이유를 모아 주세요.</p>`}
  </div>`;
  if (p.kind === 'quote') return quoteHTML;
  if (p.kind === 'why') return reasonsHTML;
  return `<div class="pg-combo">${quoteHTML}${reasonsHTML}</div>`;    // 휴대폰: 한 쪽에 어록 + 이유
}
function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }   // 글자 안의 <, & 를 안전하게

function buildBook(year) {
  single = mobileBook();
  const list = byYear[year];
  // PC: 펼친 두 쪽 = [왼쪽 어록 | 오른쪽 좋아하는 이유] / 휴대폰: 한 쪽에 둘 다
  pages = single
    ? [{ kind: 'title', year, n: list.length }, ...list.map((q, i) => ({ kind: 'combo', q, no: i + 1 })), { kind: 'end' }]
    : [{ kind: 'title', year, n: list.length }, ...list.flatMap((q, i) => [{ kind: 'quote', q, no: i + 1 }, { kind: 'why', q, no: i + 1 }]), { kind: 'end' }];
  fb.innerHTML = '<div class="fb-base left"></div><div class="fb-base right"></div>';
  fb.classList.toggle('single', single);
  // 한 장 = 앞(오른쪽 쪽) + 뒤(넘기면 왼쪽 쪽). 휴대폰은 뒤를 빈 종이로
  const seq = single ? pages.flatMap(p => [p, { kind: 'blank' }]) : pages;
  const count = Math.ceil(seq.length / 2);
  leaves = [];
  for (let j = 0; j < count; j++) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.innerHTML = `<div class="pg front">${pageHTML(seq[2 * j] || { kind: 'blank' })}<span class="pg-num">${single ? j + 1 : 2 * j + 1}</span></div>` +
                     `<div class="pg back">${pageHTML(seq[2 * j + 1] || { kind: 'blank' })}${single ? '' : `<span class="pg-num">${2 * j + 2}</span>`}</div>`;
    leaf.style.zIndex = count - j;
    fb.appendChild(leaf);
    leaves.push(leaf);
  }
  // 목차: 소설책처럼 "001 첫 문장 ······ p.3"
  tocList.innerHTML = list.map((q, i) => {
    const page = single ? i + 1 : 1 + i * 2;                    // pages 안에서의 순서 (0 = 표지)
    const pNo = page + 1;
    return `<li><button data-page="${page}"><span class="t-no">${String(i + 1).padStart(3, '0')}</span><span class="t-text">${esc(q.text)}</span><span class="t-dots"></span><span class="t-p">p.${pNo}</span></button></li>`;
  }).join('');
  cur = 0;
  render(true);
}

// 지금 몇 장 넘겼는지(cur)에 맞춰 각 장을 돌려두기
function render(instant) {
  leaves.forEach((leaf, j) => {
    const flipped = j < cur;
    leaf.classList.toggle('flipped', flipped);
    if (instant) leaf.style.transition = 'none';
    leaf.style.zIndex = flipped ? j + 1 : leaves.length - j;   // 넘긴 장은 왼쪽에 차곡차곡, 안 넘긴 장은 오른쪽에
    if (instant) { void leaf.offsetWidth; leaf.style.transition = ''; }
  });
  const pageNow = single ? cur : cur * 2;                       // 지금 보이는 (오른쪽) 쪽 = pages 순서
  document.getElementById('fb-page').textContent = single
    ? (Math.min(cur + 1, leaves.length)) + ' / ' + leaves.length
    : (cur === 0 ? '표지' : (cur * 2) + '–' + (cur * 2 + 1) + ' / ' + (leaves.length * 2));
  tocList.querySelectorAll('button').forEach(b => {
    const p = Number(b.dataset.page);
    const on = single ? p === pageNow : (p === pageNow || p === pageNow - 1);
    b.classList.toggle('on', on);
    if (on) b.scrollIntoView({ block: 'nearest' });
  });
}

function turn(dir) {
  const next = Math.max(0, Math.min(leaves.length, cur + dir));
  if (next === cur) return;
  const leaf = leaves[dir > 0 ? cur : cur - 1];
  leaf.style.zIndex = leaves.length + 5;                        // 넘어가는 장이 맨 위로
  leaf.classList.add('turning');
  setTimeout(() => leaf.classList.remove('turning'), BOOK.flipMs);
  cur = next;
  leaf.classList.toggle('flipped', dir > 0);
  setTimeout(() => render(false), BOOK.flipMs * 0.55);
  playSound('sounds/pop.wav', 0.12);
}

// 목차에서 고른 쪽까지 촤라락 넘기기 (한 장씩 빠르게)
function jumpTo(page) {
  const target = single ? page : Math.ceil(page / 2);           // 그 쪽이 보이려면 몇 장 넘겨야 하는지
  const dir = target > cur ? 1 : -1;
  let n = Math.abs(target - cur);
  const step = () => { if (n-- <= 0) return; turn(dir); setTimeout(step, CALM ? 0 : 90); };
  step();
}

function openBook(year) {
  openYear = year;
  buildBook(year);
  document.getElementById('rd-title').textContent = year + ' · ' + byYear[year].length + ' quotes';
  reader.hidden = false;
  document.documentElement.classList.add('reading');
  if (location.hash !== '#' + year) history.pushState(null, '', '#' + year);
  if (!CALM) {
    reader.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease' });
    document.getElementById('fb-wrap').animate([{ transform: 'translateY(40px) scale(.86) rotateX(14deg)', filter: 'blur(14px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' });
    document.getElementById('toc').animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 250, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
  }
  setTimeout(() => turn(1), CALM ? 0 : 700);                    // 펼치자마자 표지가 넘어가요
}
function closeBook(fromHistory) {
  if (reader.hidden) return;
  const done = () => { reader.hidden = true; document.documentElement.classList.remove('reading'); };
  if (!fromHistory && location.hash) history.pushState(null, '', location.pathname + location.search);
  openYear = null;
  if (CALM) return done();
  reader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' }).finished.then(done);
}

fb.addEventListener('click', e => {                              // 책의 오른쪽을 누르면 다음, 왼쪽을 누르면 이전
  const r = fb.getBoundingClientRect();
  const mid = single ? r.left + r.width * 0.75 : r.left + r.width / 2;
  turn(e.clientX > mid ? 1 : -1);
});
document.getElementById('fb-prev').addEventListener('click', () => turn(-1));
document.getElementById('fb-next').addEventListener('click', () => turn(1));
document.getElementById('rd-close').addEventListener('click', () => closeBook(false));
document.getElementById('rd-toc-btn').addEventListener('click', () => reader.classList.toggle('toc-open'));
tocList.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { jumpTo(Number(b.dataset.page)); reader.classList.remove('toc-open'); } });
addEventListener('keydown', e => {
  if (reader.hidden) return;
  if (e.key === 'ArrowRight') turn(1);
  if (e.key === 'ArrowLeft') turn(-1);
  if (e.key === 'Escape') closeBook(false);
});
// 손가락으로 밀어서 넘기기
let touchX = null;
fb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
fb.addEventListener('touchend', e => { if (touchX === null) return; const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1); touchX = null; });

// 주소의 #2024 로 바로 열기 + 뒤로 가기
function fromHash() {
  const y = location.hash.slice(1);
  if (byYear[y]) { if (openYear !== y) openBook(y); } else closeBook(true);
}
addEventListener('popstate', fromHash);
if (byYear[location.hash.slice(1)]) setTimeout(fromHash, 300);
