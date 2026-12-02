/* =========================================================
   생일 축하 메시지: 우체통 → 별 모양 쪽지
   1) 가운데 빨간 우체통을 누르면 1.6초 동안 부들부들 떨며 입구가 부풀어 올라요 (토하기 직전!)
   2) 펑! 별 모양 쪽지들이 쏟아져 나오며, 은하수가 소용돌이치듯 각자 자리를 찾아가요
   3) 다 쏟아지면 줄 맞춰 정리돼서 하나씩 읽기 좋아요. 쪽지를 누르면 크게 열려요.
   - 내용은 data/letters.js 의 message 칸이에요. (메시지가 빈 팬은 쪽지가 없어요)
   - 쪽지 모양은 투박하게 가위로 자른 별이에요. 쪽지마다 조금씩 다르게 삐뚤빼뚤 잘려요.
   ★ 바꿔볼 값은 아래 POST 에 있어요
   ========================================================= */

const POST = {
  shake: 1600,          // ★ 부들부들 떠는 시간 (1000 = 1초)
  fly: 90,              // ★ 우체통에서 날아가는 모습을 보여줄 쪽지 수 (나머지는 스크롤하면 나타나요)
  colors: ['#fff1b8', '#ffe9a8', '#e4f3c0', '#dbe6ff', '#fff5dc', '#ffe0b8'],   // ★ 종이 색
  tilt: 8,              // ★ 쪽지 최대 기울기 (도)
};

const notes = LETTERS.map((l, i) => ({ ...l, i })).filter(l => l.message);
const wallEl = document.getElementById('star-wall');
const mailbox = document.getElementById('mailbox');
const post = document.getElementById('post');
document.getElementById('msg-count').textContent = notes.length.toLocaleString();

// 투박하게 자른 별 모양 (꼭짓점 10개 + 변마다 삐뚤빼뚤한 점) → clip-path 다각형
function roughStar(seed) {
  let s = seed + 1;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const pts = [];
  const turn = rnd() * 0.4 - 0.2;                    // 별마다 살짝 돌아가 있어요
  for (let i = 0; i < 10; i++) {
    const r1 = (i % 2 ? 0.6 : 1) * (0.94 + rnd() * 0.08) * 50;
    const a1 = i * Math.PI / 5 - Math.PI / 2 + turn;
    const r2 = (i % 2 ? 1 : 0.6) * 50, a2 = (i + 1) * Math.PI / 5 - Math.PI / 2 + turn;
    pts.push([50 + Math.cos(a1) * r1, 52 + Math.sin(a1) * r1]);
    const m = 0.4 + rnd() * 0.2;                     // 변 가운데쯤에 가위가 삐끗한 점
    const mx = 50 + (Math.cos(a1) * r1 * (1 - m) + Math.cos(a2) * r2 * m), my = 52 + (Math.sin(a1) * r1 * (1 - m) + Math.sin(a2) * r2 * m);
    pts.push([mx + (rnd() - 0.5) * 3, my + (rnd() - 0.5) * 3]);
  }
  return 'polygon(' + pts.map(([x, y]) => x.toFixed(1) + '% ' + y.toFixed(1) + '%').join(',') + ')';
}

/* ---------- 쪽지 만들기 (처음엔 숨어 있어요) ---------- */
const noteEls = notes.map((n, k) => {
  const el = document.createElement('button');
  el.className = 'star-note';
  el.style.setProperty('--paper', POST.colors[k % POST.colors.length]);
  el.dataset.tilt = ((Math.sin(k * 12.9898) * 43758.5453 % 1) * POST.tilt).toFixed(1);
  el.style.setProperty('--tilt', el.dataset.tilt + 'deg');
  el.style.setProperty('--clip', roughStar(k));
  el.setAttribute('aria-label', n.name + '의 메시지 읽기');
  const inner = document.createElement('span'); inner.className = 'sn-inner';
  const text = document.createElement('span'); text.className = 'sn-text'; text.textContent = n.message;
  const from = document.createElement('span'); from.className = 'sn-from'; from.textContent = n.name;
  inner.append(text, from);
  el.appendChild(inner);
  el.addEventListener('click', () => openNote(k));
  wallEl.appendChild(el);
  return el;
});

/* ---------- 우체통 열기: 부들부들 → 펑 → 은하수처럼 자리 찾기 ---------- */
let opened = false;
mailbox.addEventListener('click', () => {
  if (opened) return;
  opened = true;
  document.getElementById('post-hint').textContent = '조금만 기다려요… 꽉 찼나 봐요!';
  if (CALM) return pour();
  mailbox.classList.add('rumble');                   // CSS: 덜덜 떨고, 입구가 부풀고, 별이 삐죽 나와요
  setTimeout(pour, POST.shake);
});

function pour() {
  const slot = mailbox.querySelector('.mb-slot').getBoundingClientRect();
  const sx = slot.left + slot.width / 2, sy = slot.top + slot.height / 2;
  mailbox.classList.remove('rumble');
  mailbox.classList.add('popped');
  starBurst(sx, sy, { count: 46, spread: 2, size: 18 });
  playSound('sounds/pop.wav', 0.5);
  post.classList.add('opened');                      // CSS: 우체통이 작아지며 위로, 쪽지 자리가 나타나요
  document.getElementById('post-hint').textContent = notes.length + '통의 마음이 쏟아졌어요 ✦ 쪽지를 눌러 읽어보세요';
  wallEl.hidden = false;
  noteEls.forEach((el, k) => {
    const r = el.getBoundingClientRect();
    if (CALM || k >= POST.fly || r.top > innerHeight * 1.6) { reveal(el, k); return; }   // 화면 밖 쪽지는 스크롤하면 나타나요
    const dx = sx - (r.left + r.width / 2), dy = sy - (r.top + r.height / 2);
    // 소용돌이: 출발점과 도착점 사이를 90도 비틀어 돌아가는 중간 지점
    const a = (k % 2 ? 1 : -1) * (1.2 + Math.random() * 0.6);
    const mx = (dx * Math.cos(a) - dy * Math.sin(a)) * 0.55, my = (dx * Math.sin(a) + dy * Math.cos(a)) * 0.55;
    el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${dx * 0.9}px, ${dy * 0.9 - 80}px) scale(.5) rotate(90deg)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${mx}px, ${my}px) scale(.9) rotate(240deg)`, offset: 0.55 },
      { transform: `rotate(${el.dataset.tilt}deg)`, opacity: 1 }   // (움직임 안에서는 var() 를 못 써서 숫자로)
    ], { duration: 1500 + Math.random() * 600, delay: k * 14, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'backwards' });
  });
}

/* ---------- 쪽지 크게 보기 ---------- */
const view = document.getElementById('note-view');
let openK = -1;
function openNote(k) {
  openK = (k + notes.length) % notes.length;
  const n = notes[openK];
  document.getElementById('nv-no').textContent = 'No. ' + String(openK + 1).padStart(3, '0') + ' / ' + notes.length;
  document.getElementById('nv-text').textContent = n.message;
  document.getElementById('nv-from').textContent = 'From. ' + n.name;
  const paper = document.getElementById('nv-paper');
  paper.style.setProperty('--paper', POST.colors[openK % POST.colors.length]);
  if (!view.open) {
    view.showModal();
    if (!CALM) {
      const r = noteEls[openK].getBoundingClientRect(), to = paper.getBoundingClientRect();
      paper.animate([{ transform: `translate(${r.left + r.width / 2 - to.left - to.width / 2}px, ${r.top + r.height / 2 - to.top - to.height / 2}px) scale(${r.width / to.width}) rotate(-20deg)`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  } else if (!CALM) paper.animate([{ opacity: 0, transform: 'scale(.95) rotate(-3deg)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function closeNote() { if (!view.open) return; if (CALM) return view.close(); view.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished.then(() => view.close()); }
document.getElementById('nv-close').addEventListener('click', closeNote);
document.getElementById('nv-prev').addEventListener('click', () => openNote(openK - 1));
document.getElementById('nv-next').addEventListener('click', () => openNote(openK + 1));
view.addEventListener('click', e => { if (e.target === view) closeNote(); });
view.addEventListener('cancel', e => { e.preventDefault(); closeNote(); });
addEventListener('keydown', e => { if (!view.open) return; if (e.key === 'ArrowRight') openNote(openK + 1); if (e.key === 'ArrowLeft') openNote(openK - 1); });
