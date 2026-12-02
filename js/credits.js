/* =========================================================
   크레딧 (Thanks to · Recap): 사수자리
   - 화면 가운데에 재현이의 별자리(사수자리, 12월 4일생)를 크게 그려요. 주요 별은 12개.
   - 왼쪽 별부터 하나씩: 별이 반짝 → 앞 별과 선이 이어지고 → 유리 창이 위에서 아래로 자라나며
     그 섹션의 이름들이 서서히 나타나요. (애플의 글래스모피즘 창 느낌)
   - 별을 직접 눌러도 되고, ← → 버튼·키, ❚❚ 로 멈추기.
   - 마지막 별(가장 밝은 별) = 오늘의 주인공 재현이.
   (내용은 data/credits.js, 모양은 style.css 13번 구역)
   ========================================================= */

const RECAP = {
  hold: 3800,           // ★ 섹션 하나를 보여주는 시간 (1000 = 1초). 이름이 많은 섹션은 자동으로 더 길게
  perName: 25,          // ★ 이름 하나당 더 보여주는 시간
  maxHold: 12000,       // ★ 가장 길게 보여주는 시간
};

// ★ 사수자리 주요 별 12개의 자리 (가로 100 × 세로 64 그림판 기준, 왼쪽 → 오른쪽 순서)
//   찻주전자(티팟) 모양 + 활 + 화살을 단순하게 그린 모양이에요. [x, y, 밝기(크기)]
const STARS_SGR = [
  [8, 22, 1.0],   // π
  [14, 29, 0.9],  // ο
  [19, 34, 0.9],  // ξ
  [27, 38, 1.5],  // σ 눈키 (손잡이 위)
  [30, 51, 1.1],  // τ (손잡이 아래)
  [40, 55, 1.3],  // ζ 아스켈라 (몸통 왼쪽 아래)
  [42, 40, 1.1],  // φ (몸통 왼쪽 위)
  [53, 24, 1.3],  // λ 카우스 보레알리스 (뚜껑)
  [58, 41, 1.3],  // δ 카우스 메디아
  [63, 57, 1.7],  // ε 카우스 아우스트랄리스 (가장 밝음, 바닥 오른쪽)
  [67, 13, 1.0],  // μ (활 끝)
  [76, 44, 2.2],  // γ 알나슬 (주둥이 끝) = 재현이 별
];
// 별과 별을 잇는 선 (번호끼리)
const LINES_SGR = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [5, 6], [6, 7], [7, 8], [6, 8], [5, 9], [8, 9], [7, 10], [8, 11], [9, 11]];

const svgC = document.getElementById('constellation');
const card = document.getElementById('credit-card');
const sections = CREDITS.sections.slice(0, STARS_SGR.length);
const NSG = 'http://www.w3.org/2000/svg';

// 그림 그리기: 선(처음엔 숨김) → 별(처음엔 흐림) → 이름표
svgC.innerHTML = '<defs><radialGradient id="sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffdf0"/><stop offset=".35" stop-color="#ffe9a8"/><stop offset="1" stop-color="rgba(255,215,106,0)"/></radialGradient></defs>';
const lineEls = LINES_SGR.map(([a, b]) => {
  const l = document.createElementNS(NSG, 'line');
  const [x1, y1] = STARS_SGR[a], [x2, y2] = STARS_SGR[b];
  l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
  l.setAttribute('class', 'c-line');
  l.style.setProperty('--len', Math.hypot(x2 - x1, y2 - y1).toFixed(2));
  l.dataset.a = a; l.dataset.b = b;
  svgC.appendChild(l);
  return l;
});
const starEls = STARS_SGR.map(([x, y, m], k) => {
  const g = document.createElementNS(NSG, 'g');
  g.setAttribute('class', 'c-star' + (k === STARS_SGR.length - 1 ? ' hero' : ''));
  g.setAttribute('transform', `translate(${x} ${y})`);
  g.setAttribute('tabindex', '0');
  g.setAttribute('role', 'button');
  g.setAttribute('aria-label', (sections[k] ? sections[k].title : '') + ' 보기');
  const r = 1.1 * m, L = r * 3.4, w = r * 0.22;   // 길고 날카로운 4갈래 별 (달·별 포스터처럼)
  g.innerHTML = `<circle class="halo" r="${(r * 4).toFixed(2)}" fill="url(#sg)"/>
    <path class="spark" d="M0 ${-L}L${w} ${-w}L${L * 0.75} 0L${w} ${w}L0 ${L}L${-w} ${w}L${-L * 0.75} 0L${-w} ${-w}Z"/>
    <circle class="core" r="${(r * 0.42).toFixed(2)}"/>
    <text class="c-label" y="${(r * 4.4 + 2).toFixed(1)}">${sections[k] ? sections[k].star + ' ' + sections[k].title : ''}</text>`;
  g.addEventListener('click', () => show(k, true));
  g.addEventListener('keydown', e => { if (e.key === 'Enter') show(k, true); });
  svgC.appendChild(g);
  return g;
});

/* ---------- 별 하나 보여주기 ---------- */
let at = -1, playing = !CALM, timer = null;
function show(k, byUser) {
  if (k < 0 || k >= sections.length) return;
  at = k;
  const sec = sections[k];
  starEls.forEach((s, i) => { s.classList.toggle('lit', i <= k); s.classList.toggle('now', i === k); });
  lineEls.forEach(l => l.classList.toggle('drawn', Number(l.dataset.a) <= k && Number(l.dataset.b) <= k));
  const names = sec.names === 'FORM' ? CREDITS.form : sec.names;
  document.getElementById('cc-star').textContent = sec.star + '  —  ' + (k + 1) + '번째 별 / ' + sections.length;
  document.getElementById('cc-title').textContent = sec.title;
  document.getElementById('cc-ko').textContent = sec.ko + (names.length > 8 ? ' · ' + names.length.toLocaleString() + '명' : '');
  const box = document.getElementById('cc-names');
  box.innerHTML = '';
  box.classList.toggle('many', names.length > 12);
  names.forEach(n => { const s = document.createElement('span'); s.textContent = n; box.appendChild(s); });
  const msg = document.getElementById('cc-msg');
  msg.textContent = sec.message || '';
  msg.hidden = !sec.message;
  card.classList.toggle('hero', k === sections.length - 1);

  // 쪽지 자리: 지금 켜진 별 바로 옆 (별이 왼쪽에 있으면 오른쪽에, 오른쪽에 있으면 왼쪽에)
  card.hidden = false;
  placeCard(k);
  if (!CALM) {
    card.animate([{ clipPath: 'inset(0 0 100% 0 round 24px)', opacity: 0.4 }, { clipPath: 'inset(0 0 0% 0 round 24px)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' });
    [...card.children].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(-10px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 700, delay: 150 + i * 110, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    const p = starEls[k].getBoundingClientRect();
    starBurst(p.left + p.width / 2, p.top + p.height / 2, { count: k === sections.length - 1 ? 50 : 12, spread: k === sections.length - 1 ? 1.8 : 0.6 });
  }
  document.getElementById('rc-replay').hidden = k !== sections.length - 1;
  clearTimeout(timer);
  if (byUser) setPlaying(false);
  else if (playing && k < sections.length - 1) timer = setTimeout(() => show(k + 1), Math.min(RECAP.maxHold, RECAP.hold + names.length * RECAP.perName));
}
function placeCard(k) {
  const wrap = card.parentElement.getBoundingClientRect(), st = starEls[k].querySelector('.core').getBoundingClientRect();
  const sx = st.left + st.width / 2 - wrap.left, sy = st.top + st.height / 2 - wrap.top;
  const cw = card.offsetWidth, ch = card.offsetHeight, gap = 34;
  let x, y;
  if (innerWidth < 700) { x = (wrap.width - cw) / 2; y = sy + gap; }                     // 휴대폰: 별 아래
  else { x = sx < wrap.width / 2 ? sx + gap : sx - gap - cw; y = sy - ch / 2; }
  x = Math.max(0, Math.min(wrap.width - cw, x));
  y = Math.max(-40, Math.min(wrap.height - ch + 40, y));
  card.style.left = x + 'px'; card.style.top = y + 'px';
}
addEventListener('resize', () => { if (at >= 0) placeCard(at); });
function setPlaying(v) {
  playing = v;
  const b = document.getElementById('rc-play');
  b.textContent = v ? '❚❚' : '▶';
  b.setAttribute('aria-label', v ? '멈춤' : '재생');
  clearTimeout(timer);
  if (v) timer = setTimeout(() => show(Math.min(at + 1, sections.length - 1)), 1200);
}
document.getElementById('rc-play').addEventListener('click', () => setPlaying(!playing));
document.getElementById('rc-prev').addEventListener('click', () => show(Math.max(0, at - 1), true));
document.getElementById('rc-next').addEventListener('click', () => show(Math.min(sections.length - 1, at + 1), true));
document.getElementById('rc-replay').addEventListener('click', () => { setPlaying(true); show(0); });
addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(Math.min(sections.length - 1, at + 1), true); if (e.key === 'ArrowLeft') show(Math.max(0, at - 1), true); });

// 시작: 별자리가 흐릿하게 나타난 뒤 첫 번째 별부터
setTimeout(() => show(0), CALM ? 0 : 1200);
