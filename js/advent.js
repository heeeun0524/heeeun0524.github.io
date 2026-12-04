/* =========================================================
   홈 케이크 캘린더 (빈티지 4단 케이크 — 케이크 단 자체가 열려요)
   - 케이크 한 단(또는 한 단을 나눈 조각) = 페이지 하나.
   - 단을 누르면 크림 앞면이 앞으로 '툭' 젖혀지며 열리고(뒷면엔 케이크 속 단면이 보여요),
     안쪽에서 빛나는 작은 선물 상자와 소개가 나타나요.
   - 열린 단을 한 번 더 누르면 선물 상자 뚜껑이 펑 열리고 별이 터지며
     그 자리로 빨려 들어가듯(줌인) 그 페이지로 이동해요. (common.js 의 zoomTo)
   - 다른 단을 열면 먼저 열려 있던 단은 닫혀요.
   (조각 내용은 data/advent.js, 생크림 장식 모양은 style.css 7-2번 구역)
   ========================================================= */

/* ---------- 선물 상자에서 튀어나올 그림 (SVG, 가로세로 100칸) ---------- */
const ICONS = {
  record: `<circle cx="50" cy="50" r="40" fill="#151d55"/><circle cx="50" cy="50" r="30" fill="none" stroke="#4a6be0" stroke-width="1.5"/><circle cx="50" cy="50" r="22" fill="none" stroke="#4a6be0" stroke-width="1.5"/><circle cx="50" cy="50" r="13" fill="#ffd76a"/><circle cx="50" cy="50" r="2.5" fill="#fff"/>`,
  bouquet: `<path d="M50 92 L38 52 M50 92 L50 50 M50 92 L62 52" stroke="#6f9e3a" stroke-width="3"/><g fill="#fff">${Array.from({ length: 22 }, (_, i) => `<circle cx="${50 + Math.cos(i * 2.4) * (8 + i * 1.3)}" cy="${36 + Math.sin(i * 2.4) * (6 + i * 0.9)}" r="${3 + (i % 3)}"/>`).join('')}</g><path d="M36 70 Q50 80 64 70 L58 84 Q50 78 42 84Z" fill="#9db6ff"/>`,
  book: `<path d="M12 26 Q31 18 50 28 V84 Q31 74 12 82Z" fill="#4a6be0"/><path d="M88 26 Q69 18 50 28 V84 Q69 74 88 82Z" fill="#fff5dc"/><path d="M58 42 H78 M58 52 H78 M58 62 H72" stroke="#151d55" stroke-width="2.5"/><path d="M30 44l2 4.5 5 .4-3.8 3.3 1.2 4.9L30 54.5 25.6 57l1.2-4.9L23 48.9l5-.4z" fill="#ffd76a"/>`,
  mailbox: `<rect x="30" y="20" width="40" height="52" rx="20" fill="#e2384f"/><rect x="38" y="38" width="24" height="5" rx="2" fill="#7a1324"/><rect x="45" y="72" width="10" height="22" fill="#151d55"/><path d="M70 30 h10 v14 h-6z" fill="#ffd76a"/><path d="M44 10l1.6 3.6 3.9.3-3 2.6.9 3.8-3.4-2.1-3.4 2.1.9-3.8-3-2.6 3.9-.3z" fill="#ffd76a"/>`,
  star: `<path d="M50 6l12 27 29 2.5-22 19 7 28.5L50 68 24 83l7-28.5-22-19 29-2.5z" fill="#ffd76a"/><circle cx="20" cy="20" r="4" fill="#b5dc63"/><circle cx="84" cy="80" r="3" fill="#fff"/>`,
  constellation: `<path d="M12 60 L30 40 L50 50 L66 28 L88 44 M50 50 L58 76" stroke="#9db6ff" stroke-width="2" stroke-dasharray="3 3"/>${[[12, 60], [30, 40], [50, 50], [66, 28], [88, 44], [58, 76]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 3 ? 6 : 4}" fill="${i === 3 ? '#ffd76a' : '#fff5dc'}"/>`).join('')}`,
};

const cakeCal = document.getElementById('cake-cal');
cakeCal.insertAdjacentHTML('beforeend', `
  <div class="cc-top" aria-hidden="true">
    <span class="cc-plate">재현아 생일 축하해</span>
    <span class="cc-cherry"></span><span class="cc-cherry"></span><span class="cc-cherry"></span>
  </div>`);
let openSlice = null;
CAKE_TIERS.forEach((w, ti) => {
  const tier = document.createElement('div');
  tier.className = 'tier';
  tier.style.setProperty('--w', w + '%');
  tier.style.setProperty('--z', 10 - ti);              // 위 단이 아래 단 윗면을 살짝 덮도록
  tier.insertAdjacentHTML('beforeend', '<span class="tier-top" aria-hidden="true"></span>');
  ADVENT.filter(item => item.tier === ti + 1).forEach(item => tier.appendChild(makeSlice(item)));
  cakeCal.appendChild(tier);
});
cakeCal.insertAdjacentHTML('beforeend', '<div class="cc-stand" aria-hidden="true"></div>');

function makeSlice(item) {
  const slice = document.createElement('button');
  slice.className = 'slice';
  slice.type = 'button';
  slice.style.setProperty('--accent', item.color);
  slice.setAttribute('aria-label', item.title + ' 케이크 단 열기');
  slice.innerHTML = `
    <span class="slice-inside">
      <span class="giftbox"><span class="gb-lid"></span><span class="gb-box"></span><svg class="gb-icon" viewBox="0 0 100 100" aria-hidden="true">${ICONS[item.icon] || ICONS.star}</svg></span>
      <span class="slice-text"><b>${item.title}</b><span class="desc">${item.desc}</span><span class="go">한 번 더 누르면 열려요 ✦</span></span>
    </span>
    <span class="slice-front">
      <span class="sf-a"><span class="sf-label">${item.title}</span></span>
      <span class="sf-b" aria-hidden="true"></span>
    </span>`;
  slice.addEventListener('click', () => onSlice(slice, item));
  return slice;
}

function onSlice(slice, item) {
  if (slice.classList.contains('open')) { unwrap(slice, item); return; }   // 두 번째: 선물 열고 이동
  if (openSlice && openSlice !== slice) openSlice.classList.remove('open'); // 다른 단 닫기
  slice.classList.add('open');
  openSlice = slice;
  playSound('sounds/pop.wav', 0.2);
  const r = slice.getBoundingClientRect();
  starBurst(r.left + r.width / 2, r.top + r.height / 2, { count: 8, spread: 0.5, size: 10 });
}

// 케이크 바깥(배경)을 누르거나 Esc 를 누르면 열린 단이 다시 닫혀요
function closeSlice() {
  if (!openSlice) return;
  openSlice.classList.remove('open');
  openSlice = null;
}
document.addEventListener('click', e => { if (openSlice && !e.target.closest('.slice')) closeSlice(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openSlice) closeSlice(); });

// 선물 상자가 열리며 그림이 튀어나오고 → 그 자리로 줌인
function unwrap(slice, item) {
  slice.classList.add('unwrap');
  playSound('sounds/pop.wav', 0.4);
  const r = slice.querySelector('.giftbox').getBoundingClientRect();
  starBurst(r.left + r.width / 2, r.top + r.height / 2, { count: 20, spread: 0.9 });
  setTimeout(() => zoomTo(item.href, r.left + r.width / 2, r.top + r.height / 2), CALM ? 0 : 550);
}
