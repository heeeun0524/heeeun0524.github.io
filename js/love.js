/* =========================================================
   홈 첫 화면: "사랑은 넘쳐야 해"
   - 팬들이 보낸 마음 하나 = 별 하나. 별이 하늘에서 쏟아져 유리병을 채우고,
     병이 가득 차면 넘쳐흘러 바닥에 쌓여요. (사랑은 넘쳐야 하니까!)
   - 별 개수 = 생일 메시지 + "나에게 재현이란" 답 + 입덕 이야기 개수 (data/letters.js 에서 자동으로 세요)
   - 촛불을 끄고 불이 켜지면 쏟아지기 시작해요. 병을 누르면 별이 톡 튀어 올라요.
   ★ 병 크기·별 크기·쏟아지는 빠르기는 아래 값으로 바꿔요
   ========================================================= */

const LOVE = {
  jarWidth: 0.13,       // ★ 유리병 폭 (화면 폭의 몇 배, 최소 150px)
  jarHeight: 0.27,      // ★ 유리병 높이 (화면 높이의 몇 배)
  floor: 0.9,           // ★ 바닥 높이 (화면 위에서부터 몇 %). 넘친 별이 여기에 쌓여요
  starSize: 8,          // ★ 별 하나 크기 (px). 휴대폰은 자동으로 작아져요
  perFrame: 6,          // ★ 한 번에 쏟아지는 별 개수 (클수록 빨리 채워져요)
};

// 별 개수 세기: 비어 있는 칸은 빼고 세요
const loveParts = [
  ['생일 메시지', LETTERS.filter(l => l.message).length],
  ['나에게 재현이란', LETTERS.filter(l => l.answer).length],
  ['입덕 이야기', LETTERS.filter(l => l.story).length],
];
const loveTotal = loveParts.reduce((a, p) => a + p[1], 0);
document.getElementById('love-parts').innerHTML = loveParts.map(([k, n]) => `<span class="pill">${k} <b>${n.toLocaleString()}</b></span>`).join('');

const heap = document.getElementById('love-canvas');
const hctx = heap.getContext('2d');
const countOut = document.getElementById('love-count');
let HW, HH, FL, SZ, cols, heights, walls, jar, settled = [], falling = [], landed = 0, spawned = 0, started = false;

function heapSize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  HW = heap.clientWidth; HH = heap.clientHeight;
  heap.width = HW * dpr; heap.height = HH * dpr;
  hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  SZ = HW < 640 ? Math.max(5, LOVE.starSize - 3) : LOVE.starSize;
  cols = Math.floor(HW / SZ);
  FL = HH * (HW < 640 ? 0.82 : LOVE.floor);
  const jw = Math.max(HW < 640 ? 100 : 130, HW * LOVE.jarWidth), jh = HH * (HW < 640 ? 0.22 : LOVE.jarHeight);
  jar = { x: HW / 2 - jw / 2, w: jw, h: jh, y: FL - jh };
  // 칸(열)마다 쌓인 높이. 병의 벽이 있는 칸은 처음부터 병 높이만큼 막혀 있어요 → 병이 다 차야 넘쳐요
  heights = new Array(cols).fill(0);
  walls = new Array(cols).fill(0);
  const left = Math.floor(jar.x / SZ), right = Math.floor((jar.x + jar.w) / SZ);
  walls[left] = walls[right] = Math.floor(jar.h / SZ);
  settled = []; falling = []; landed = 0; spawned = 0;
}

// 별 하나가 떨어질 자리 찾기: 모래처럼 낮은 옆 칸으로 흘러내려요 (모래더미 규칙)
function findSpot(c) {
  const h = i => Math.max(heights[i], walls[i]);
  for (let guard = 0; guard < 400; guard++) {
    const l = c > 0 ? h(c - 1) : Infinity, r = c < cols - 1 ? h(c + 1) : Infinity, me = h(c);
    // 두 칸 옆까지 보고 흘러내려요 → 경사가 완만한 언덕 모양 (뾰족한 삼각형이 되지 않게)
    const ll = c > 1 ? h(c - 2) : Infinity, rr = c < cols - 2 ? h(c + 2) : Infinity;
    const canL = l < me - 1 || (l < me && ll < me - 1), canR = r < me - 1 || (r < me && rr < me - 1);
    if (canL && canR) c += Math.random() < 0.5 ? -1 : 1;
    else if (canL) c -= 1;
    else if (canR) c += 1;
    else break;
  }
  return c;
}

function spawn() {
  const mid = Math.floor((jar.x + jar.w / 2) / SZ);
  let c = mid + Math.round((Math.random() - 0.5) * (jar.w / SZ) * 0.5);
  c = findSpot(c);
  const row = Math.max(heights[c], walls[c]);
  heights[c] = row + 1;
  const tx = c * SZ + SZ / 2 + (Math.random() - 0.5) * 2, ty = FL - row * SZ - SZ / 2;
  falling.push({ x: jar.x + jar.w / 2 + (Math.random() - 0.5) * jar.w * 0.6, y: -20 - Math.random() * 80, tx, ty, vy: 2 + Math.random() * 2,
    r: SZ * (0.55 + Math.random() * 0.35), kind: randomStar(), prism: Math.random() < 0.06, color: STAR_COLORS[spawned % STAR_COLORS.length], rot: Math.random() * 3, phase: Math.random() * 6 });
  spawned++;
}

function drawJar() {
  const { x, y, w, h } = jar, r = w * 0.22, lip = 10;
  hctx.save();
  // 유리병: 아래가 둥근 넓은 입구 병. 아주 옅은 유리빛 + 가장자리 반사 + 입구 테두리
  hctx.beginPath();
  hctx.moveTo(x, y + lip); hctx.lineTo(x, y + h - r); hctx.quadraticCurveTo(x, y + h, x + r, y + h);
  hctx.lineTo(x + w - r, y + h); hctx.quadraticCurveTo(x + w, y + h, x + w, y + h - r); hctx.lineTo(x + w, y + lip);
  const g = hctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(190,215,255,.20)'); g.addColorStop(0.18, 'rgba(255,255,255,.05)'); g.addColorStop(0.8, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(190,215,255,.16)');
  hctx.fillStyle = g; hctx.fill();
  hctx.strokeStyle = 'rgba(225,235,255,.55)'; hctx.lineWidth = 1.6; hctx.stroke();
  // 입구 테두리 (타원)
  hctx.beginPath(); hctx.ellipse(x + w / 2, y + lip, w / 2 + 4, lip, 0, 0, Math.PI * 2);
  hctx.strokeStyle = 'rgba(235,242,255,.7)'; hctx.lineWidth = 2; hctx.stroke();
  // 반짝이는 반사광 두 줄
  hctx.strokeStyle = 'rgba(255,255,255,.4)'; hctx.lineWidth = 4; hctx.lineCap = 'round';
  hctx.beginPath(); hctx.moveTo(x + 12, y + lip + 22); hctx.lineTo(x + 12, y + h * 0.62); hctx.stroke();
  hctx.lineWidth = 2; hctx.beginPath(); hctx.moveTo(x + 22, y + lip + 30); hctx.lineTo(x + 22, y + h * 0.4); hctx.stroke();
  // 리본으로 묶은 종이 꼬리표 (손글씨)
  const tx = x + w + 8, ty = y + h * 0.26;
  hctx.strokeStyle = 'rgba(143,199,255,.9)'; hctx.lineWidth = 2;
  hctx.beginPath(); hctx.moveTo(x + w - 2, y + lip + 14); hctx.quadraticCurveTo(x + w + 6, ty - 10, tx + 10, ty + 4); hctx.stroke();
  hctx.save(); hctx.translate(tx, ty); hctx.rotate(0.12);
  hctx.fillStyle = '#fff4d6'; hctx.beginPath(); hctx.moveTo(0, 6); hctx.lineTo(10, 0); hctx.lineTo(76, 0); hctx.lineTo(76, 30); hctx.lineTo(10, 30); hctx.lineTo(0, 24); hctx.closePath(); hctx.fill();
  hctx.fillStyle = '#2b3170'; hctx.font = '700 15px Gaegu, "Noto Sans CJK KR", sans-serif'; hctx.textAlign = 'center';
  hctx.fillText('To. 재현', 43, 21);
  hctx.restore();
  hctx.restore();
}

let lastT = 0;
function heapLoop(time) {
  if (landed > 20) document.getElementById('love-rays')?.classList.add('on');   // 별이 쌓이기 시작하면 빛살이 서서히
  const k = Math.min(4, lastT ? (time - lastT) / 16.7 : 1); lastT = time;   // 느린 기기에서도 같은 속도로
  hctx.clearRect(0, 0, HW, HH);
  if (started && spawned < loveTotal) for (let i = 0; i < LOVE.perFrame * k && spawned < loveTotal; i++) spawn();
  // 별이 쌓일수록 병 주변이 따뜻하게 밝아져요
  const glow = Math.min(1, landed / Math.max(1, loveTotal));
  if (glow > 0) {
    const cx = jar.x + jar.w / 2, cy = FL - jar.h * 0.4, R = jar.w * (1.4 + glow * 1.6);
    const gg = hctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    gg.addColorStop(0, `rgba(255,224,150,${0.22 * glow})`); gg.addColorStop(1, 'rgba(255,224,150,0)');
    hctx.fillStyle = gg; hctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  }
  settled.forEach(s => drawStarShape(hctx, s.tx, s.ty, s.r, s.kind, s.color, 0.55 + 0.45 * Math.sin(time * 0.002 + s.phase), s.rot, s.prism, true));
  falling = falling.filter(f => {
    f.vy += 0.5 * k; f.y += f.vy * k; f.x += (f.tx - f.x) * Math.min(1, 0.08 * k);
    if (f.y >= f.ty) { f.y = f.ty; settled.push(f); landed++; countOut.textContent = landed.toLocaleString(); return false; }
    drawStarShape(hctx, f.x, f.y, f.r, f.kind, f.color, 1, f.rot, f.prism);
    return true;
  });
  drawJar();
  requestAnimationFrame(heapLoop);
}

heapSize();
addEventListener('resize', () => { const was = landed; heapSize(); for (let i = 0; i < was; i++) { spawn(); } falling.forEach(f => { f.y = f.ty; settled.push(f); }); falling = []; landed = was; });
heap.addEventListener('click', e => { starBurst(e.clientX, e.clientY, { count: 16 }); });
countOut.textContent = '0';
document.getElementById('love-total').textContent = loveTotal.toLocaleString();

// 불이 켜지면(또는 이미 켜져 있으면) 쏟아지기 시작. 움직임 줄이기면 한 번에 다 채워요
function startHeap() {
  if (started) return;
  started = true;
  if (CALM) { while (spawned < loveTotal) spawn(); falling.forEach(f => { f.y = f.ty; settled.push(f); }); landed = spawned; falling = []; countOut.textContent = landed.toLocaleString(); }
}
if (document.getElementById('lights') && !document.documentElement.classList.contains('lights-seen')) addEventListener('lights-on', () => setTimeout(startHeap, 500), { once: true });
else setTimeout(startHeap, 600);
requestAnimationFrame(heapLoop);
