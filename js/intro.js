/* =========================================================
   홈 시작 화면: 오늘의 다이어리 꾸미기 (다꾸)
   1) 왼쪽 쪽에는 "오늘은 재현이 생일이다" 일기가 적혀 있어요.
   2) 아래 스티커 판에서 스티커를 끌어다 오른쪽 쪽에 붙여요. (누르기만 해도 붙어요)
      붙인 스티커는 다시 끌어서 옮길 수 있고, 다이어리 밖으로 끌어내면 떼어져요.
   3) 3개 이상 붙이면 '다 꾸몄어요' → 다이어리가 탁 덮이고 촛불 화면으로 넘어가요.
   ★ 일기 내용은 index.html 의 .diary-text, 스티커는 아래 STICKERS 목록에서 바꿔요.
   ========================================================= */

const NEED = 3;                 // ★ 몇 개 이상 붙여야 '다 꾸몄어요' 버튼이 켜질지
const intro = document.getElementById('intro');

/* ---------- 스티커 목록 ----------
   id: 이름 · w: 크기(px) · art: 그림 (SVG 또는 HTML)
   새 스티커를 넣으려면 { id, w, art } 를 하나 더 적으세요. 그림 파일을 쓰려면 art 에 '<img src="images/파일.png" alt="">' */
const STICKERS = [
  { id: 'dachshund', w: 150, art: dachshundSVG() },     // ★ 재현이를 닮은 닥스훈트 (아래 함수에서 그려요)
  { id: 'star', w: 70, art: `<svg viewBox="0 0 100 100"><path d="M50 4c4 26 20 42 46 46-26 4-42 20-46 46-4-26-20-42-46-46C30 46 46 30 50 4z" fill="#ffd76a"/><circle cx="80" cy="18" r="6" fill="#b5dc63"/></svg>` },
  { id: 'cake', w: 84, art: `<svg viewBox="0 0 100 100"><rect x="16" y="46" width="68" height="38" rx="8" fill="#fffaf0" stroke="#e8dcc6" stroke-width="2"/><path d="M16 56 q8 10 17 0 t17 0 t17 0 t17 0" stroke="#a9c3ff" stroke-width="5" fill="none"/><circle cx="34" cy="42" r="7" fill="#d42a44"/><circle cx="66" cy="42" r="7" fill="#d42a44"/><rect x="47" y="20" width="6" height="24" fill="#b5dc63"/><path d="M50 6c5 7 5 11 0 13-5-2-5-6 0-13z" fill="#ffd76a"/></svg>` },
  { id: 'gift', w: 76, art: `<svg viewBox="0 0 100 100"><rect x="18" y="42" width="64" height="44" rx="6" fill="#9db6ff"/><rect x="12" y="30" width="76" height="16" rx="5" fill="#b4a7ff"/><rect x="45" y="30" width="10" height="56" fill="#ffd76a"/><path d="M50 30C36 8 18 22 34 30zM50 30C64 8 82 22 66 30z" fill="#ffd76a"/></svg>` },
  { id: 'date', w: 96, art: `<div class="stk-label"><b>12.04</b><span>JAEHYUN DAY</span></div>` },
  { id: 'door', w: 66, art: `<svg viewBox="0 0 80 100"><path d="M10 96V30a30 30 0 0 1 60 0v66z" fill="#b5dc63"/><path d="M18 96V32a22 22 0 0 1 44 0v64z" fill="#6f9e3a"/><circle cx="54" cy="64" r="4" fill="#ffd76a"/><path d="M40 16l2.5 5.5 6 .5-4.5 4 1.4 6-5.4-3.2-5.4 3.2 1.4-6-4.5-4 6-.5z" fill="#ffd76a"/></svg>` },
  { id: 'tape1', w: 130, art: `<div class="stk-tape t1">HAPPY BIRTHDAY ✦</div>` },
  { id: 'tape2', w: 120, art: `<div class="stk-tape t2"></div>` },
  { id: 'memo', w: 120, art: `<div class="stk-memo"><b>오늘의 기분</b><span>★★★★★</span><span>두근두근 100%</span></div>` },
  { id: 'photo', w: 96, art: `<div class="stk-polaroid"><img src="images/photo1.jpg" alt=""><span>with Jaehyun</span></div>` },
  { id: 'stamp', w: 72, art: `<div class="stk-stamp">明</div>` },
  { id: 'sparkles', w: 80, art: `<svg viewBox="0 0 100 100"><path d="M30 10c2 14 9 21 23 23-14 2-21 9-23 23-2-14-9-21-23-23 14-2 21-9 23-23z" fill="#fff5dc"/><path d="M72 46c1.6 11 7 16.4 18 18-11 1.6-16.4 7-18 18-1.6-11-7-16.4-18-18 11-1.6 16.4-7 18-18z" fill="#b5dc63"/><circle cx="76" cy="18" r="5" fill="#ffd76a"/></svg>` },
];

// ★ 재현이를 닮은 닥스훈트: 앞머리처럼 내려온 털, 별이 박힌 반짝이는 눈, 장난스러운 웃음, 연두 손수건
function dachshundSVG() {
  return `<svg viewBox="0 0 220 150" aria-label="재현이를 닮은 닥스훈트 스티커">
    <path d="M168 78c18-10 28-30 26-46" stroke="#a8693a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <rect x="64" y="64" width="116" height="50" rx="25" fill="#c88b52"/>
    <path d="M70 102c30 10 76 10 104 0" stroke="#e7b37c" stroke-width="10" stroke-linecap="round" fill="none" opacity=".6"/>
    <rect x="76" y="100" width="14" height="30" rx="7" fill="#a8693a"/><rect x="98" y="102" width="14" height="28" rx="7" fill="#c88b52"/>
    <rect x="146" y="100" width="14" height="30" rx="7" fill="#a8693a"/><rect x="164" y="98" width="14" height="30" rx="7" fill="#c88b52"/>
    <path d="M74 70l-10 22 22-6z" fill="#7cbb3e"/><path d="M60 74h44l-22 22z" fill="#b5dc63"/><path d="M82 78l1.6 3.6 3.9.3-3 2.6.9 3.8-3.4-2.1-3.4 2.1.9-3.8-3-2.6 3.9-.3z" fill="#ffd76a"/>
    <circle cx="66" cy="58" r="36" fill="#c88b52"/>
    <ellipse cx="38" cy="70" rx="22" ry="15" fill="#e7b37c"/>
    <ellipse cx="22" cy="64" rx="7" ry="5.5" fill="#3a2418"/><ellipse cx="20" cy="62" rx="2" ry="1.3" fill="#fff" opacity=".7"/>
    <path d="M30 78q8 7 18 0" stroke="#3a2418" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M38 81q4 8 9 1" fill="#ff9fae"/>
    <path d="M86 36c16 4 22 26 18 50-2 10-14 12-18 2-6-16-8-34 0-52z" fill="#6b3f22"/>
    <path d="M36 34c6-16 24-24 42-20 10 2 16 8 18 16-8-4-14-4-18-2 2 4 2 8 0 12-4-6-10-8-16-8 2 4 2 8-2 10-4-6-12-8-24-8z" fill="#6b3f22"/>
    <circle cx="58" cy="52" r="10" fill="#1f1530"/>
    <path d="M61 43l1.8 4.2 4.4.4-3.4 2.9 1 4.4-3.8-2.3-3.8 2.3 1-4.4-3.4-2.9 4.4-.4z" fill="#ffe9a8"/>
    <circle cx="53" cy="56" r="2.2" fill="#fff"/>
    <ellipse cx="74" cy="66" rx="7" ry="4.5" fill="#ffb867" opacity=".55"/>
    <path d="M196 20l2 5 5 .5-4 3.5 1.2 5-4.2-2.6-4.2 2.6 1.2-5-4-3.5 5-.5z" fill="#ffd76a"/><circle cx="12" cy="26" r="4" fill="#b5dc63"/>
  </svg>`;
}

/* ---------- 스티커 판 채우기 ---------- */
const tray = document.getElementById('tray');
const deco = document.getElementById('deco');
const doneBtn = document.getElementById('deco-done');
const countEl = document.getElementById('deco-count');

STICKERS.forEach(s => {
  const slot = document.createElement('button');
  slot.className = 'slot';
  slot.type = 'button';
  slot.dataset.id = s.id;
  slot.setAttribute('aria-label', s.id + ' 스티커 붙이기');
  slot.innerHTML = `<span class="stk" style="--w:${s.w}px">${s.art}</span>`;
  tray.appendChild(slot);
  setupDrag(slot.firstChild, slot, true);
});

/* ---------- 끌어서 붙이기 (마우스·손가락 모두: pointer 이벤트) ---------- */
function overPage(x, y) {
  const r = deco.getBoundingClientRect();
  return x > r.left && x < r.right && y > r.top && y < r.bottom;
}
function setupDrag(el, slot, fromTray) {
  el.addEventListener('pointerdown', e => {
    if (el.closest('.slot.used') && fromTray) return;
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY };
    const rect = el.getBoundingClientRect();
    let ghost = null, moved = false;
    const move = ev => {
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) {                                  // 처음 움직이는 순간: 손에 든 '유령' 스티커 만들기
        moved = true;
        ghost = el.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.style.width = rect.width + 'px';
        document.body.appendChild(ghost);
        el.classList.add('lifted');
      }
      ghost.style.transform = `translate(${rect.left + dx}px, ${rect.top + dy}px) rotate(${dx * 0.04}deg) scale(1.08)`;
      deco.classList.toggle('hover', overPage(ev.clientX, ev.clientY));
    };
    const up = ev => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      deco.classList.remove('hover');
      if (!moved) { if (fromTray) placeRandom(slot); return; }   // 그냥 눌렀으면 아무 자리에 붙이기
      const r = ghost.getBoundingClientRect();
      ghost.remove();
      el.classList.remove('lifted');
      if (overPage(ev.clientX, ev.clientY)) {
        const page = deco.getBoundingClientRect();
        place(slot, (r.left - page.left) / page.width * 100, (r.top - page.top) / page.height * 100, fromTray ? null : el);
      } else if (!fromTray) unstick(el, slot);       // 다이어리 밖으로 끌어냈으면 떼기
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  });
}

// 다이어리 위에 붙이기 (x, y = 다이어리 쪽 안에서의 % 위치)
function place(slot, x, y, existing) {
  const s = STICKERS.find(k => k.id === slot.dataset.id);
  let el = existing;
  if (!el) {
    el = document.createElement('span');
    el.className = 'stk placed';
    el.style.setProperty('--w', s.w * 0.86 + 'px');
    el.innerHTML = s.art;
    el.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg');
    deco.appendChild(el);
    slot.classList.add('used');                     // 스티커 판에는 떼어낸 자국만 남아요
    setupDrag(el, slot, false);
    playSound('sounds/pop.wav', 0.35);
    if (!CALM) el.animate([{ transform: 'rotate(var(--r)) scale(1.5)', opacity: 0 }, { transform: 'rotate(var(--r)) scale(0.92)', opacity: 1, offset: 0.7 }, { transform: 'rotate(var(--r)) scale(1)' }], { duration: 450, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    const b = deco.getBoundingClientRect();
    starBurst(b.left + b.width * (x + 8) / 100, b.top + b.height * (y + 8) / 100, { count: 10, spread: 0.6, size: 10 });
  }
  el.style.left = Math.max(-8, Math.min(88, x)) + '%';
  el.style.top = Math.max(-8, Math.min(88, y)) + '%';
  update();
}
function placeRandom(slot) {
  place(slot, 8 + Math.random() * 60, 10 + Math.random() * 60, null);
}
function unstick(el, slot) {
  el.remove();
  slot.classList.remove('used');
  update();
}
function update() {
  const n = deco.querySelectorAll('.placed').length;
  countEl.textContent = n + ' / ' + NEED;
  doneBtn.disabled = n < NEED;
  doneBtn.classList.toggle('ready', n >= NEED);
  deco.classList.toggle('has', n > 0);
}

/* ---------- 다 꾸몄어요: 다이어리가 탁 덮이고 → 반짝이며 떠올라 사라져요 ---------- */
function finish() {
  try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  const done = () => {
    intro.remove();
    document.documentElement.classList.remove('intro-on');
    window.dispatchEvent(new Event('intro-done'));   // 촛불 화면에게 "이제 시작!" 신호
  };
  if (CALM) return done();
  playSound('sounds/pop.wav', 0.4);
  const page = document.getElementById('deco-page');
  const diary = document.getElementById('diary');
  intro.classList.add('closing');                    // 스티커 판·버튼은 먼저 사라져요
  const flip = matchMedia('(max-width: 640px)').matches ? 'rotateX(180deg)' : 'rotateY(-180deg)';   // 휴대폰은 위로 덮어요
  page.animate([{ transform: 'none' }, { transform: flip }], { duration: 900, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished.then(() => {
    const r = diary.getBoundingClientRect();
    starBurst(r.left + r.width / 2, r.top + r.height / 2, { count: 30, spread: 1.3 });
    const shift = matchMedia('(max-width: 640px)').matches ? 'translate(0, -20%)' : 'translate(-25%, 0)';
    diary.animate([{ transform: 'none' }, { transform: shift, offset: 0.25 }, { transform: shift + ' translateY(-30vh) scale(0.3) rotate(-12deg)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 600, easing: 'ease', fill: 'forwards' }).finished.then(done);
  });
}
doneBtn.addEventListener('click', finish);
document.getElementById('skip-intro').addEventListener('click', finish);

/* ---------- 시작 (이번 방문에서 이미 봤으면 건너뛰기) ---------- */
let introSeenAlready = false;
try { introSeenAlready = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
if (introSeenAlready) intro.remove();
else {
  document.documentElement.classList.add('intro-on');
  update();
  if (!CALM) tray.querySelectorAll('.slot').forEach((el, i) => el.animate(
    [{ opacity: 0, transform: 'translateY(24px) scale(.9)' }, { opacity: 1, transform: 'none' }],
    { duration: 600, delay: 300 + i * 50, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }));
}
